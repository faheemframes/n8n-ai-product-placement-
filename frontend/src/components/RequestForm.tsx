import { useState } from 'react';
import { ImageOff, Loader2, Play, RotateCcw, Sparkles } from 'lucide-react';
import { SUCKSI_SAMPLES } from '../data/samples';
import type { PlacementRequest, SamplePreset, ValidationError } from '../types';

interface RequestFormProps {
  form: PlacementRequest;
  onChange: (next: PlacementRequest) => void;
  onSubmit: () => void;
  onReset: () => void;
  onSelectPreset: (preset: SamplePreset) => void;
  activePresetId: string | null;
  loading: boolean;
  errors: ValidationError[];
}

function ImagePreview({ url, label }: { url: string; label: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = url.trim().startsWith('http') && failedUrl !== url;

  return (
    <div className="relative h-24 w-full overflow-hidden rounded-lg border border-zinc-800/90 bg-zinc-950">
      {showImage ? (
        <img
          src={url}
          alt={label}
          onError={() => setFailedUrl(url)}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-1 text-zinc-600">
          <ImageOff className="h-4 w-4" />
          <span className="font-mono text-[10px]">
            {url.trim() ? 'Preview unavailable' : 'No URL provided'}
          </span>
        </div>
      )}
      <span className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300 backdrop-blur-sm">
        {label}
      </span>
    </div>
  );
}

export function RequestForm({
  form,
  onChange,
  onSubmit,
  onReset,
  onSelectPreset,
  activePresetId,
  loading,
  errors,
}: RequestFormProps) {
  const getError = (field: string) => errors.find((e) => e.field === field)?.message;

  const update = <K extends keyof PlacementRequest>(key: K, value: PlacementRequest[K]) => {
    onChange({ ...form, [key]: value });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-5 rounded-2xl border border-zinc-800/80 bg-[#101014]/95 p-5 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Pipeline Input</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Load a SUCKSI preset or supply your own product &amp; lifestyle URLs.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/70 px-2 py-1 text-[11px] text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
          title="Reset form to default sample"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Presets */}
      <div>
        <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
          <Sparkles className="h-3 w-3 text-[#b8ff00]" />
          Sample Scenarios
        </div>
        <div className="flex flex-wrap gap-2">
          {SUCKSI_SAMPLES.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                  active
                    ? 'border-[#b8ff00]/50 bg-[#b8ff00]/10 text-[#b8ff00]'
                    : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <span className="font-medium">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Previews */}
      <div className="grid grid-cols-2 gap-3">
        <ImagePreview url={form.product_image_url} label="Product" />
        <ImagePreview url={form.scene_image_url} label="Scene" />
      </div>

      {/* Brand Name */}
      <div>
        <label
          htmlFor="brand_name"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400"
        >
          Brand Name
        </label>
        <input
          id="brand_name"
          type="text"
          value={form.brand_name}
          onChange={(e) => update('brand_name', e.target.value)}
          placeholder="SUCKSI"
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-[#b8ff00]/50 focus:outline-none focus:ring-1 focus:ring-[#b8ff00]/30"
        />
        {getError('brand_name') && (
          <p className="mt-1 text-xs text-rose-400">{getError('brand_name')}</p>
        )}
      </div>

      {/* Product Image URL */}
      <div>
        <label
          htmlFor="product_image_url"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400"
        >
          Product Image URL
        </label>
        <input
          id="product_image_url"
          type="url"
          value={form.product_image_url}
          onChange={(e) => update('product_image_url', e.target.value)}
          placeholder="https://..."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:border-[#b8ff00]/50 focus:outline-none focus:ring-1 focus:ring-[#b8ff00]/30"
        />
        {getError('product_image_url') && (
          <p className="mt-1 text-xs text-rose-400">{getError('product_image_url')}</p>
        )}
      </div>

      {/* Scene Image URL */}
      <div>
        <label
          htmlFor="scene_image_url"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400"
        >
          Scene Image URL
        </label>
        <input
          id="scene_image_url"
          type="url"
          value={form.scene_image_url}
          onChange={(e) => update('scene_image_url', e.target.value)}
          placeholder="https://..."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:border-[#b8ff00]/50 focus:outline-none focus:ring-1 focus:ring-[#b8ff00]/30"
        />
        {getError('scene_image_url') && (
          <p className="mt-1 text-xs text-rose-400">{getError('scene_image_url')}</p>
        )}
      </div>

      {/* Product Description */}
      <div>
        <label
          htmlFor="product_description"
          className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400"
        >
          Product Description
        </label>
        <textarea
          id="product_description"
          rows={4}
          value={form.product_description}
          onChange={(e) => update('product_description', e.target.value)}
          placeholder="Describe wrapper colors, logo placement, shape, and materials..."
          className="w-full resize-none rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-zinc-200 placeholder-zinc-600 focus:border-[#b8ff00]/50 focus:outline-none focus:ring-1 focus:ring-[#b8ff00]/30"
        />
        {getError('product_description') && (
          <p className="mt-1 text-xs text-rose-400">{getError('product_description')}</p>
        )}
      </div>

      {/* Mock Mode Toggle */}
      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-800/90 bg-zinc-950/70 px-3.5 py-2.5">
        <div>
          <p className="text-xs font-medium text-zinc-200">Deterministic Mock Mode</p>
          <p className="text-[11px] text-zinc-500">
            Runs n8n without paid LLM or image-editing API keys.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={form.mock_mode}
          onClick={() => update('mock_mode', !form.mock_mode)}
          className={`relative h-5 w-9 shrink-0 rounded-full transition ${
            form.mock_mode ? 'bg-[#b8ff00]' : 'bg-zinc-700'
          }`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-zinc-950 transition ${
              form.mock_mode ? 'left-4.5' : 'left-0.5'
            }`}
          />
        </button>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#b8ff00] px-4 py-2.5 font-display text-sm font-bold text-zinc-950 transition hover:bg-[#c8ff33] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Running n8n Workflow…
          </>
        ) : (
          <>
            <Play className="h-4 w-4 fill-current" />
            Run Placement Pipeline
          </>
        )}
      </button>
    </form>
  );
}
