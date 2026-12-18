/**
 * Local Workflow-JSON Webhook Runner (Docker-free fallback)
 *
 * Executes the real JavaScript inside `workflows/sucksi-product-placement.json`
 * over HTTP on POST /webhook/sucksi-product-placement so you can exercise the
 * full frontend + webhook contract on machines where Docker / n8n are not
 * installed yet.
 *
 * NOTE: This is NOT the n8n runtime binary. Use `docker compose up -d` for
 * the full n8n UI, visual node editor, and live HTTP Request nodes.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const workflowPath = path.join(rootDir, 'workflows', 'sucksi-product-placement.json');
const PORT = Number(process.env.N8N_PORT || 5678);

function loadWorkflow() {
  const workflow = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
  return new Map(workflow.nodes.map((n) => [n.name, n]));
}

function runCodeNode(nodeByName, nodeName, inputJson, { env = {}, nodeOutputs = {} } = {}) {
  const node = nodeByName.get(nodeName);
  if (!node) throw new Error(`Missing workflow node: ${nodeName}`);
  const code = node.parameters?.jsCode;
  const context = vm.createContext({
    URL,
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
      first: () => ({ json: nodeOutputs[refName] ?? {} }),
    }),
  });
  const result = vm.runInContext(`(function(){\n${code}\n})()`, context, {
    filename: `${nodeName}.js`,
  });
  return JSON.parse(JSON.stringify(result[0].json));
}

function executeWorkflow(payload) {
  const nodeByName = loadWorkflow();
  const env = {
    MOCK_MODE: process.env.MOCK_MODE ?? 'true',
    LLM_API_URL: process.env.LLM_API_URL ?? 'https://api.openai.com/v1/chat/completions',
    LLM_API_KEY: process.env.LLM_API_KEY ?? '',
    LLM_MODEL: process.env.LLM_MODEL ?? 'gpt-4o-mini',
    IMAGE_EDIT_PROVIDER: process.env.IMAGE_EDIT_PROVIDER ?? 'none',
    IMAGE_EDIT_API_URL: process.env.IMAGE_EDIT_API_URL ?? '',
    IMAGE_EDIT_API_KEY: process.env.IMAGE_EDIT_API_KEY ?? '',
    IMAGE_EDIT_MODEL: process.env.IMAGE_EDIT_MODEL ?? '',
  };

  const validated = runCodeNode(nodeByName, 'Validate Input', { body: payload }, { env });

  if (!validated.is_valid) {
    return {
      statusCode: 400,
      body: {
        execution_status: 'validation_failed',
        status_message: 'Request failed input validation. Check validation_errors and retry.',
        mock_mode: validated.config.mock_mode,
        pipeline_meta: {
          ...validated.pipeline_meta,
          runtime: 'local-workflow-json-runner',
        },
        validation_errors: validated.validation_errors,
        scene_analysis: null,
        generated_prompt: null,
        editing_instructions: null,
        output_image_url: null,
      },
    };
  }

  // Note: Live HTTP Request nodes require n8n runtime; this fallback executes mock/brief nodes only.
  const analyzed = runCodeNode(nodeByName, 'Scene Analyst (Mock Mode)', validated, { env });
  const prompted = runCodeNode(nodeByName, 'Prompt Engineer', analyzed, { env });
  const briefed = runCodeNode(nodeByName, 'Image Editor (Brief Builder)', prompted, { env });
  const formatted = runCodeNode(nodeByName, 'Format Response (Pending)', briefed, { env });

  formatted.pipeline_meta = {
    ...formatted.pipeline_meta,
    runtime: 'local-workflow-json-runner',
  };
  formatted.status_message = `${formatted.status_message} (Executed via local workflow-JSON runner; install Docker/n8n for the full n8n runtime and live HTTP nodes.)`;

  return { statusCode: 200, body: formatted };
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'X-Runner': 'local-workflow-json-runner',
  });
  res.end(JSON.stringify(body, null, 2));
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === 'GET' && req.url === '/healthz') {
    sendJson(res, 200, {
      status: 'ok',
      runtime: 'local-workflow-json-runner',
      workflow: 'sucksi-ai-product-placement',
      note: 'Fallback runner executing real Code nodes from workflows/sucksi-product-placement.json',
    });
    return;
  }

  const isWebhook =
    req.method === 'POST' &&
    (req.url === '/webhook/sucksi-product-placement' ||
      req.url === '/webhook-test/sucksi-product-placement');

  if (!isWebhook) {
    sendJson(res, 404, { error: 'Not found. POST to /webhook/sucksi-product-placement' });
    return;
  }

  let raw = '';
  req.on('data', (chunk) => {
    raw += chunk;
    if (raw.length > 1_000_000) req.destroy();
  });

  req.on('end', () => {
    let payload = {};
    try {
      payload = raw ? JSON.parse(raw) : {};
    } catch {
      sendJson(res, 400, {
        execution_status: 'validation_failed',
        status_message: 'Invalid JSON request body.',
      });
      return;
    }

    try {
      const { statusCode, body } = executeWorkflow(payload);
      console.log(
        `[${new Date().toISOString()}] POST ${req.url} -> ${statusCode} (${body.execution_status})`
      );
      sendJson(res, statusCode, body);
    } catch (err) {
      console.error('Workflow execution error:', err);
      sendJson(res, 500, {
        execution_status: 'error',
        status_message: err instanceof Error ? err.message : 'Workflow execution error',
      });
    }
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('==============================================================');
  console.log(' SUCKSI local workflow-JSON runner (Docker-free fallback)');
  console.log(` Webhook: http://127.0.0.1:${PORT}/webhook/sucksi-product-placement`);
  console.log(` Health:  http://127.0.0.1:${PORT}/healthz`);
  console.log(' Source:  workflows/sucksi-product-placement.json');
  console.log(' Note:    Use "docker compose up -d" for the full n8n UI.');
  console.log('==============================================================');
});
