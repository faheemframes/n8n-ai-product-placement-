import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  ImageIcon,
  Layers,
  MapPin,
  Palette,
  ScanEye,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { PipelineResponse } from '../types';

interface StageResultsProps {
  result: PipelineResponse;
  activeTab: 'scene' | 'prompt' | 'editor';
  onTabChange: (tab: 'scene' | 'prompt' | 'editor') => void;
  onOpenJson: () => void;
}

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-zinc-700 hover:text-white"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-[#b8ff00]" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          {label}
        </>
      )}
    </button>
  );
}

export function StageResults({
  result,
  activeTab,
  onTabChange,
  onOpenJson,
}: StageResultsProps) {
  const [promptVariant, setPromptVariant] = useState<'generic' | 'flux_kontext' | 'openai_gpt_image'>(
    'generic'
  );

  const statusConfig = {
    pending_image_edit: {
      icon: Clock,
      label: 'PENDING IMAGE EDIT',
      classes: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
    },
    completed: {
      icon: CheckCircle2,
      label: 'IMAGE GENERATED',
      classes: 'border-[#b8ff00]/35 bg-[#b8ff00]/10 text-[#b8ff00]',
    },
    validation_failed: {
      icon: AlertTriangle,
      label: 'VALIDATION FAILED',
      classes: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
    },
    image_edit_failed: {
      icon: AlertTriangle,
      label: 'IMAGE EDIT FAILED',
      classes: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
    },
  }[result.execution_status];

  const StatusIcon = statusConfig.icon;
  const scene = result.scene_analysis;
  const prompt = result.generated_prompt;
  const editor = result.editing_instructions;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800/80 bg-[#101014]/95 p-5 shadow-2xl">
      {/* Execution summary banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${statusConfig.classes}`}
            >
              <StatusIcon className="h-3 w-3" />
              {statusConfig.label}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {result.pipeline_meta.execution_id}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-zinc-300">{result.status_message}</p>
        </div>

        <button
          type="button"
          onClick={onOpenJson}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-[#00f0ff]/40 hover:text-white"
        >
          <Code2 className="h-3.5 w-3.5 text-[#00f0ff]" />
          Raw JSON
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-zinc-800/80 bg-zinc-950 p-1">
        {[
          { id: 'scene' as const, label: '01 · Scene Analyst', icon: ScanEye },
          { id: 'prompt' as const, label: '02 · Prompt Engineer', icon: Sparkles },
          { id: 'editor' as const, label: '03 · Image Editor', icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                active
                  ? 'bg-zinc-800/90 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#b8ff00]' : ''}`} />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(' · ')[1]}</span>
            </button>
          );
        })}
      </div>

      {/* Stage 1: Scene Analyst */}
      {activeTab === 'scene' && scene && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-white">Environment &amp; Framing</h3>
            <span className="rounded-md border border-[#00f0ff]/25 bg-[#00f0ff]/10 px-2 py-0.5 font-mono text-[10px] text-[#00f0ff]">
              source: {scene.analysis_source}
            </span>
          </div>

          <p className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5 text-sm leading-relaxed text-zinc-200">
            {scene.environment}
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                Lighting Profile
              </div>
              <dl className="space-y-1.5 text-xs">
                {[
                  ['Type', scene.lighting.type],
                  ['Direction', scene.lighting.direction],
                  ['Temp', scene.lighting.color_temperature],
                  ['Intensity', scene.lighting.intensity],
                  ['Shadows', scene.lighting.shadow_quality],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <dt className="w-16 shrink-0 font-mono text-[11px] text-zinc-500">{k}</dt>
                    <dd className="text-zinc-200">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                <Camera className="h-3.5 w-3.5 text-[#00f0ff]" />
                Camera &amp; Perspective
              </div>
              <dl className="space-y-1.5 text-xs">
                {[
                  ['Angle', scene.camera_angle],
                  ['Comp', scene.composition],
                  ['Persp', scene.perspective],
                  ['DOF', scene.visual_style.depth_of_field],
                  ['Texture', scene.visual_style.grain_texture],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <dt className="w-16 shrink-0 font-mono text-[11px] text-zinc-500">{k}</dt>
                    <dd className="text-zinc-200">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Placement Zones */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-[#b8ff00]" />
              Empty Placement Areas
            </div>
            <div className="space-y-2">
              {scene.empty_placement_areas.map((zone) => {
                const pct = Math.round(zone.suitability_score * 100);
                return (
                  <div
                    key={zone.zone}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-white">
                          {zone.zone}
                        </span>
                        <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                          {zone.coordinates_hint}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#b8ff00]">
                        {pct}% match
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#00f0ff] to-[#b8ff00]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-zinc-400">
                      <span className="text-zinc-300">{zone.surface}:</span> {zone.rationale}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Palette */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <Palette className="h-3.5 w-3.5 text-zinc-400" />
              Visual Style
            </div>
            <span className="text-xs text-zinc-300">{scene.visual_style.mood}</span>
            <div className="ml-auto flex items-center gap-1.5">
              {scene.visual_style.palette.map((hex) => (
                <div
                  key={hex}
                  className="flex items-center gap-1 rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5"
                  title={hex}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-sm border border-white/10"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="font-mono text-[10px] text-zinc-400">{hex}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stage 2: Prompt Engineer */}
      {activeTab === 'prompt' && prompt && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(
                [
                  ['generic', 'Master Prompt'],
                  ['flux_kontext', 'Flux Kontext'],
                  ['openai_gpt_image', 'OpenAI Image'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPromptVariant(id)}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                    promptVariant === id
                      ? 'border-[#b8ff00]/40 bg-[#b8ff00]/10 text-[#b8ff00]'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <CopyButton
              text={prompt.provider_variants[promptVariant]}
              label="Copy Prompt"
            />
          </div>

          <div className="rounded-xl border border-zinc-800/90 bg-zinc-950 p-4">
            <p className="font-mono text-xs leading-6 text-zinc-200">
              {prompt.provider_variants[promptVariant]}
            </p>
          </div>

          <div className="rounded-xl border border-rose-500/20 bg-rose-950/15 p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-rose-300">
                Negative Prompt
              </span>
              <CopyButton text={prompt.negative_prompt} label="Copy" />
            </div>
            <p className="font-mono text-[11px] leading-relaxed text-rose-200/80">
              {prompt.negative_prompt}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
            <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-[#b8ff00]" />
              Identity &amp; Branding Preservation Locks
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(prompt.preservation_checklist).map(([key, enabled]) => (
                <span
                  key={key}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] ${
                    enabled
                      ? 'border-[#b8ff00]/25 bg-[#b8ff00]/10 text-[#b8ff00]'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-500'
                  }`}
                >
                  <Check className="h-3 w-3" />
                  {key.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              ['Lighting Match', prompt.lighting_integration_notes],
              ['Perspective', prompt.perspective_placement_notes],
              ['Camera & Depth', prompt.camera_depth_notes],
            ].map(([title, body]) => (
              <div
                key={title}
                className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3"
              >
                <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  {title}
                </p>
                <p className="text-xs leading-relaxed text-zinc-300">{body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stage 3: Image Editor */}
      {activeTab === 'editor' && editor && (
        <div className="space-y-4">
          {/* Output Image Area (honest) */}
          {result.output_image_url ? (
            <div className="overflow-hidden rounded-xl border border-[#b8ff00]/30 bg-zinc-950">
              <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2">
                <span className="font-mono text-[11px] text-[#b8ff00]">
                  Generated Output Image
                </span>
                <a
                  href={result.output_image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-300 hover:text-white"
                >
                  Open
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <img
                src={result.output_image_url}
                alt="Edited product placement result"
                className="max-h-96 w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex flex-col items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-200">
                    No edited image generated yet (honest status: {result.execution_status})
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Configure <code className="font-mono text-zinc-200">IMAGE_EDIT_API_URL</code> and{' '}
                    <code className="font-mono text-zinc-200">IMAGE_EDIT_API_KEY</code> in{' '}
                    <code className="font-mono text-zinc-200">.env</code> and set{' '}
                    <code className="font-mono text-zinc-200">MOCK_MODE=false</code> to execute a live provider.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Transform Specs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Scale', editor.placement_transform.scale_relative_to_frame],
              ['Rotation', `${editor.placement_transform.rotation_deg}°`],
              ['Anchor', editor.placement_transform.anchor_point],
              ['Layer', editor.placement_transform.depth_layer],
            ].map(([label, val]) => (
              <div
                key={label}
                className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3"
              >
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  {label}
                </p>
                <p className="mt-1 text-xs font-medium text-zinc-200">{val}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Mask Instructions
            </p>
            <p className="text-xs leading-relaxed text-zinc-300">{editor.mask_instructions}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Compositing &amp; Blending Steps
              </p>
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-300">
                {editor.blending_steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Art-Direction QA Checklist
              </p>
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-300">
                {editor.qa_checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00f0ff]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Payload preview */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Ready Provider API Payload Preview (No Secrets)
              </span>
              <CopyButton
                text={JSON.stringify(editor.api_payload_preview, null, 2)}
                label="Copy Payload"
              />
            </div>
            <pre className="max-h-52 overflow-auto font-mono text-[11px] leading-relaxed text-zinc-400">
              {JSON.stringify(editor.api_payload_preview, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
