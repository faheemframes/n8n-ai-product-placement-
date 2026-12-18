import { useState } from 'react';
import { AlertCircle, Terminal, Workflow } from 'lucide-react';
import { Header } from './components/Header';
import { JsonDrawer } from './components/JsonDrawer';
import { PipelineStepper } from './components/PipelineStepper';
import { RequestForm } from './components/RequestForm';
import { StageResults } from './components/StageResults';
import { SUCKSI_SAMPLES } from './data/samples';
import {
  DEFAULT_WEBHOOK_URL,
  triggerProductPlacementWorkflow,
  WebhookRequestError,
} from './lib/api';
import { validatePlacementRequest } from './lib/validation';
import type {
  PipelineResponse,
  PlacementRequest,
  SamplePreset,
  ValidationError,
} from './types';

export default function App() {
  const [webhookUrl, setWebhookUrl] = useState(DEFAULT_WEBHOOK_URL);
  const [showConfig, setShowConfig] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(SUCKSI_SAMPLES[0].id);
  const [form, setForm] = useState<PlacementRequest>({ ...SUCKSI_SAMPLES[0].payload });
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; isUnreachable: boolean } | null>(null);
  const [result, setResult] = useState<PipelineResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'scene' | 'prompt' | 'editor'>('scene');
  const [showJsonDrawer, setShowJsonDrawer] = useState(false);

  const handleSelectPreset = (preset: SamplePreset) => {
    setActivePresetId(preset.id);
    setForm({ ...preset.payload });
    setValidationErrors([]);
    setError(null);
  };

  const handleReset = () => {
    handleSelectPreset(SUCKSI_SAMPLES[0]);
    setResult(null);
    setActiveTab('scene');
  };

  const handleSubmit = async () => {
    setError(null);
    const localErrors = validatePlacementRequest(form);
    if (localErrors.length > 0) {
      setValidationErrors(localErrors);
      return;
    }

    setValidationErrors([]);
    setLoading(true);
    try {
      const response = await triggerProductPlacementWorkflow(webhookUrl, form);
      setResult(response);
      setActiveTab('scene');
    } catch (err) {
      if (err instanceof WebhookRequestError) {
        if (err.responseBody?.validation_errors?.length) {
          setValidationErrors(err.responseBody.validation_errors);
        }
        setError({ message: err.message, isUnreachable: err.isUnreachable });
      } else {
        setError({
          message: err instanceof Error ? err.message : 'Unexpected request error.',
          isUnreachable: false,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-grid min-h-screen">
      <Header
        webhookUrl={webhookUrl}
        onWebhookUrlChange={setWebhookUrl}
        showConfig={showConfig}
        onToggleConfig={() => setShowConfig((prev) => !prev)}
        mockMode={form.mock_mode}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#b8ff00]">
              Creative Automation Workbench
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Product Placement Pipeline
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-400">
              Submits real JSON requests to the local{' '}
              <code className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-xs text-zinc-200">
                sucksi-ai-product-placement
              </code>{' '}
              n8n webhook and displays the structured output of each stage.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
            <Workflow className="h-3.5 w-3.5 text-[#00f0ff]" />
            <span>POST</span>
            <span className="max-w-[240px] truncate text-zinc-300">{webhookUrl}</span>
          </div>
        </div>

        <div className="mb-6">
          <PipelineStepper
            loading={loading}
            status={result?.execution_status ?? null}
            hasResult={Boolean(result)}
            onSelectStage={(stage) => setActiveTab(stage)}
          />
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <RequestForm
              form={form}
              onChange={(next) => {
                setActivePresetId(null);
                setForm(next);
              }}
              onSubmit={handleSubmit}
              onReset={handleReset}
              onSelectPreset={handleSelectPreset}
              activePresetId={activePresetId}
              loading={loading}
              errors={validationErrors}
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            {error && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                  <div className="space-y-2">
                    <h3 className="font-display text-sm font-semibold text-rose-200">
                      Webhook Request Failed
                    </h3>
                    <p className="text-xs leading-relaxed text-rose-200/80">{error.message}</p>
                    {error.isUnreachable && (
                      <div className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950/90 p-3.5 font-mono text-[11px] text-zinc-300">
                        <div className="mb-1.5 flex items-center gap-1.5 text-zinc-400">
                          <Terminal className="h-3.5 w-3.5 text-[#b8ff00]" />
                          Quick Start Checklist
                        </div>
                        <ol className="list-decimal space-y-1 pl-4 text-zinc-400">
                          <li>
                            Run <code className="text-zinc-200">docker compose up -d</code>
                          </li>
                          <li>
                            Open <code className="text-zinc-200">http://localhost:5678</code> and import{' '}
                            <code className="text-zinc-200">workflows/sucksi-product-placement.json</code>
                          </li>
                          <li>Toggle the workflow switch to Active</li>
                          <li>Click Run Placement Pipeline again</li>
                        </ol>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {result ? (
              <StageResults
                result={result}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onOpenJson={() => setShowJsonDrawer(true)}
              />
            ) : (
              !error && (
                <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#0d0d11]/70 p-8 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-[#00f0ff]">
                    <Workflow className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Ready to trigger n8n
                  </h2>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
                    Click <span className="font-semibold text-[#b8ff00]">Run Placement Pipeline</span>{' '}
                    to POST your product and scene URLs to the real n8n webhook. You will inspect
                    Scene Analysis, Prompt Engineering, and the Image Editing Brief stage by stage.
                  </p>
                  <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2 font-mono text-[10px] text-zinc-500">
                    <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 px-2 py-2">
                      No fake results
                    </div>
                    <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 px-2 py-2">
                      Mock mode default
                    </div>
                    <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 px-2 py-2">
                      Contract tested
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </main>

      {showJsonDrawer && result && (
        <JsonDrawer data={result} onClose={() => setShowJsonDrawer(false)} />
      )}
    </div>
  );
}
