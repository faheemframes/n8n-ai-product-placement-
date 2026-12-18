import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const workflowPath = path.join(rootDir, 'workflows', 'sucksi-product-placement.json');
const samplesPath = path.join(rootDir, 'samples', 'sucksi-requests.json');

const workflow = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
const samples = JSON.parse(fs.readFileSync(samplesPath, 'utf8'));

const nodeByName = new Map(workflow.nodes.map((n) => [n.name, n]));

function runCodeNode(nodeName, inputJson, { env = {}, nodeOutputs = {} } = {}) {
  const node = nodeByName.get(nodeName);
  assert.ok(node, `Missing node: ${nodeName}`);
  assert.equal(node.type, 'n8n-nodes-base.code', `Node "${nodeName}" is not a Code node`);

  const code = node.parameters?.jsCode;
  assert.ok(typeof code === 'string' && code.length > 0, `Empty jsCode in "${nodeName}"`);

  const wrappedCode = `(function() {\n${code}\n})()`;
  const context = vm.createContext({
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Error,
    $env: env,
    $input: {
      first: () => ({ json: inputJson }),
      all: () => [{ json: inputJson }],
    },
    $: (refName) => ({
      first: () => {
        if (!(refName in nodeOutputs)) {
          throw new Error(`Unexpected upstream reference "$('${refName}')" in ${nodeName}`);
        }
        return { json: nodeOutputs[refName] };
      },
    }),
  });

  const result = vm.runInContext(wrappedCode, context, { filename: `${nodeName}.js` });
  assert.ok(Array.isArray(result) && result.length > 0, `Node "${nodeName}" must return an array of items`);
  assert.ok(result[0] && typeof result[0].json === 'object', `Node "${nodeName}" item must contain .json`);
  // Round-trip through JSON to match n8n item serialization across nodes and host realm
  return JSON.parse(JSON.stringify(result[0].json));
}

function testWorkflowStructure() {
  assert.equal(workflow.name, 'sucksi-ai-product-placement');
  assert.ok(Array.isArray(workflow.nodes) && workflow.nodes.length >= 10);

  const ids = new Set();
  for (const node of workflow.nodes) {
    assert.ok(node.id && !ids.has(node.id), `Duplicate or missing node ID on ${node.name}`);
    ids.add(node.id);
    assert.ok(node.name && node.type && Array.isArray(node.position), `Invalid node shape: ${node.name}`);
  }

  // Verify every connection points to an existing node
  for (const [source, outputs] of Object.entries(workflow.connections)) {
    assert.ok(nodeByName.has(source), `Connection source not found: ${source}`);
    for (const branch of outputs.main || []) {
      for (const edge of branch) {
        assert.ok(nodeByName.has(edge.node), `Connection target not found: ${edge.node}`);
      }
    }
  }

  // Secret hygiene check
  const rawWorkflow = JSON.stringify(workflow);
  assert.ok(!/sk-[a-zA-Z0-9]{20,}/.test(rawWorkflow), 'Workflow must never contain hardcoded OpenAI keys');
  assert.ok(!/Bearer\s+[A-Za-z0-9\-_]{20,}/.test(rawWorkflow), 'Workflow must never contain hardcoded Bearer tokens');

  // Ensure webhook trigger exists
  const webhook = nodeByName.get('Webhook Trigger');
  assert.equal(webhook.type, 'n8n-nodes-base.webhook');
  assert.equal(webhook.parameters.httpMethod, 'POST');
  assert.equal(webhook.parameters.path, 'sucksi-product-placement');

  console.log('PASS: Workflow structure, connections, and secret hygiene checks');
}

function testInvalidInputContract() {
  const out = runCodeNode('Validate Input', {
    body: {
      product_image_url: 'ftp://not-http.example/img.png',
      scene_image_url: '',
      product_description: 'short',
      brand_name: 'S',
    },
  });

  assert.equal(out.is_valid, false);
  assert.equal(out.validation_errors.length, 4);
  const fields = out.validation_errors.map((e) => e.field);
  assert.deepEqual(fields.sort(), [
    'brand_name',
    'product_description',
    'product_image_url',
    'scene_image_url',
  ]);
  console.log('PASS: Input validation rejects invalid payloads with structured errors');
}

function testMockPipelineEndToEnd() {
  for (const sample of samples) {
    const validated = runCodeNode(
      'Validate Input',
      { body: sample.payload },
      { env: { MOCK_MODE: 'true' } }
    );
    assert.equal(validated.is_valid, true, `Sample "${sample.id}" should be valid`);
    assert.equal(validated.config.use_live_llm, false);
    assert.equal(validated.config.use_live_image_edit, false);

    const analyzed = runCodeNode('Scene Analyst (Mock Mode)', validated);
    assert.equal(analyzed.scene_analysis.analysis_source, 'mock_deterministic');
    assert.ok(analyzed.scene_analysis.environment.length > 20);
    assert.ok(analyzed.scene_analysis.lighting.direction);
    assert.ok(analyzed.scene_analysis.empty_placement_areas.length >= 1);
    assert.ok(Array.isArray(analyzed.scene_analysis.visual_style.palette));

    const prompted = runCodeNode('Prompt Engineer', analyzed);
    assert.ok(prompted.generated_prompt.master_prompt.includes(sample.payload.brand_name));
    assert.ok(prompted.generated_prompt.negative_prompt.length > 20);
    assert.equal(prompted.generated_prompt.preservation_checklist.readable_branding, true);
    assert.ok(prompted.generated_prompt.provider_variants.flux_kontext);
    assert.ok(prompted.generated_prompt.provider_variants.openai_gpt_image);

    const briefed = runCodeNode('Image Editor (Brief Builder)', prompted);
    assert.equal(briefed.editing_instructions.api_invocation_enabled, false);
    assert.equal(briefed.editing_instructions.provider, 'none');
    assert.ok(briefed.editing_instructions.blending_steps.length >= 4);

    const finalResp = runCodeNode('Format Response (Pending)', briefed);
    assert.equal(finalResp.execution_status, 'pending_image_edit');
    assert.equal(finalResp.output_image_url, null);
    assert.equal(finalResp.mock_mode, true);
    assert.ok(finalResp.scene_analysis);
    assert.ok(finalResp.generated_prompt);
    assert.ok(finalResp.editing_instructions);

    console.log(`PASS: Mock pipeline contract passed for sample "${sample.id}"`);
  }
}

function testLiveImageEditFormatting() {
  const validated = runCodeNode(
    'Validate Input',
    { body: { ...samples[0].payload, mock_mode: false } },
    {
      env: {
        MOCK_MODE: 'false',
        LLM_API_KEY: 'test-key-placeholder',
        IMAGE_EDIT_PROVIDER: 'custom-provider',
        IMAGE_EDIT_API_URL: 'https://provider.example/edit',
        IMAGE_EDIT_API_KEY: 'test-key-placeholder',
      },
    }
  );
  assert.equal(validated.config.use_live_llm, true);
  assert.equal(validated.config.use_live_image_edit, true);

  const analyzed = runCodeNode('Scene Analyst (Mock Mode)', validated);
  const prompted = runCodeNode('Prompt Engineer', analyzed);
  const briefed = runCodeNode('Image Editor (Brief Builder)', prompted);

  const successResp = runCodeNode(
    'Format Response (Live Edit)',
    { output_image_url: 'https://cdn.example/edited-sucksi.png' },
    { nodeOutputs: { 'Image Editor (Brief Builder)': briefed } }
  );
  assert.equal(successResp.execution_status, 'completed');
  assert.equal(successResp.output_image_url, 'https://cdn.example/edited-sucksi.png');

  const failedResp = runCodeNode(
    'Format Response (Live Edit)',
    { error: { message: 'Provider timeout' } },
    { nodeOutputs: { 'Image Editor (Brief Builder)': briefed } }
  );
  assert.equal(failedResp.execution_status, 'image_edit_failed');
  assert.equal(failedResp.output_image_url, null);

  console.log('PASS: Live image edit response formatter handles success and failure honestly');
}

async function testLiveWebhook() {
  const webhookUrl = process.env.WEBHOOK_URL || 'http://localhost:5678/webhook/sucksi-product-placement';
  console.log(`Testing live n8n webhook at ${webhookUrl} ...`);
  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(samples[0].payload),
  });
  assert.equal(res.status, 200, `Expected HTTP 200 from live webhook, got ${res.status}`);
  const data = await res.json();
  assert.ok(['pending_image_edit', 'completed', 'image_edit_failed'].includes(data.execution_status));
  assert.ok(data.scene_analysis && data.generated_prompt && data.editing_instructions);
  console.log(`PASS: Live webhook returned status "${data.execution_status}"`);
}

async function main() {
  testWorkflowStructure();
  testInvalidInputContract();
  testMockPipelineEndToEnd();
  testLiveImageEditFormatting();

  if (process.argv.includes('--live')) {
    await testLiveWebhook();
  }

  console.log('\nAll workflow contract checks passed.');
}

main().catch((err) => {
  console.error('\nTEST FAILED:', err);
  process.exit(1);
});
