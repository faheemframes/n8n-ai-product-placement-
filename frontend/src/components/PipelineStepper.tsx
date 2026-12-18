import { CheckCircle2, Clock, Layers, Loader2, ScanEye, Sparkles, XCircle } from 'lucide-react';
import type { ExecutionStatus } from '../types';

interface PipelineStepperProps {
  loading: boolean;
  status: ExecutionStatus | null;
  hasResult: boolean;
  onSelectStage?: (stage: 'scene' | 'prompt' | 'editor') => void;
}

export function PipelineStepper({
  loading,
  status,
  hasResult,
  onSelectStage,
}: PipelineStepperProps) {
  const isError = status === 'validation_failed' || status === 'image_edit_failed';

  const stages = [
    {
      id: 'scene' as const,
      num: '01',
      title: 'Scene Analyst',
      subtitle: 'Lighting, camera & zones',
      icon: ScanEye,
      state: loading
        ? 'running'
        : hasResult
          ? 'done'
          : isError
            ? 'error'
            : 'idle',
    },
    {
      id: 'prompt' as const,
      num: '02',
      title: 'Prompt Engineer',
      subtitle: 'Brand-locked edit prompt',
      icon: Sparkles,
      state: loading
        ? 'running'
        : hasResult
          ? 'done'
          : isError
            ? 'error'
            : 'idle',
    },
    {
      id: 'editor' as const,
      num: '03',
      title: 'Image Editor',
      subtitle: status === 'completed' ? 'Provider returned image' : 'Structured brief & status',
      icon: Layers,
      state: loading
        ? 'running'
        : status === 'completed'
          ? 'done'
          : status === 'pending_image_edit'
            ? 'pending'
            : isError
              ? 'error'
              : 'idle',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {stages.map((stage) => {
        const Icon = stage.icon;
        const badgeStyles =
          stage.state === 'done'
            ? 'border-[#b8ff00]/30 bg-[#b8ff00]/10 text-[#b8ff00]'
            : stage.state === 'pending'
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              : stage.state === 'running'
                ? 'border-[#00f0ff]/35 bg-[#00f0ff]/10 text-[#00f0ff]'
                : stage.state === 'error'
                  ? 'border-rose-500/35 bg-rose-500/10 text-rose-300'
                  : 'border-zinc-800 bg-zinc-900/70 text-zinc-500';

        return (
          <button
            key={stage.id}
            type="button"
            disabled={!hasResult}
            onClick={() => hasResult && onSelectStage?.(stage.id)}
            className={`group flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
              hasResult
                ? 'cursor-pointer hover:border-zinc-700 hover:bg-zinc-900/90'
                : 'cursor-default'
            } ${
              stage.state === 'running'
                ? 'border-[#00f0ff]/30 bg-[#0d1115]'
                : 'border-zinc-800/80 bg-[#101014]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${badgeStyles}`}>
                {stage.state === 'running' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-zinc-500">{stage.num}</span>
                  <span className="font-display text-sm font-semibold text-zinc-100">
                    {stage.title}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500">{stage.subtitle}</p>
              </div>
            </div>

            <div>
              {stage.state === 'done' && (
                <CheckCircle2 className="h-4 w-4 text-[#b8ff00]" />
              )}
              {stage.state === 'pending' && <Clock className="h-4 w-4 text-amber-400" />}
              {stage.state === 'error' && <XCircle className="h-4 w-4 text-rose-400" />}
            </div>
          </button>
        );
      })}
    </div>
  );
}
