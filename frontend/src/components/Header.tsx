import { Settings2, Workflow, Zap } from 'lucide-react';

interface HeaderProps {
  webhookUrl: string;
  onWebhookUrlChange: (url: string) => void;
  showConfig: boolean;
  onToggleConfig: () => void;
  mockMode: boolean;
}

export function Header({
  webhookUrl,
  onWebhookUrlChange,
  showConfig,
  onToggleConfig,
  mockMode,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#08080a]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#b8ff00]/30 bg-[#b8ff00]/10 text-[#b8ff00] shadow-[0_0_20px_rgba(184,255,0,0.12)]">
            <Zap className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-tight text-white">
                SUCKSI
              </span>
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                n8n Pipeline
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              AI Product Placement Studio · 3-Stage Webhook Workflow
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] sm:inline-flex ${
              mockMode
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                : 'border-[#00f0ff]/30 bg-[#00f0ff]/10 text-[#00f0ff]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                mockMode ? 'bg-amber-400' : 'bg-[#00f0ff]'
              }`}
            />
            {mockMode ? 'MOCK MODE' : 'LIVE API MODE'}
          </span>

          <button
            type="button"
            onClick={onToggleConfig}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showConfig
                ? 'border-[#b8ff00]/40 bg-[#b8ff00]/10 text-[#b8ff00]'
                : 'border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            Webhook
          </button>
        </div>
      </div>

      {showConfig && (
        <div className="border-t border-zinc-800/80 bg-[#0d0d11]">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <label
              htmlFor="webhook-url"
              className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400"
            >
              <Workflow className="h-3.5 w-3.5 text-[#00f0ff]" />
              n8n Webhook Endpoint
            </label>
            <input
              id="webhook-url"
              type="url"
              value={webhookUrl}
              onChange={(e) => onWebhookUrlChange(e.target.value)}
              placeholder="/webhook/sucksi-product-placement"
              className="w-full flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:border-[#00f0ff]/60 focus:outline-none focus:ring-1 focus:ring-[#00f0ff]/40"
            />
            <button
              type="button"
              onClick={() => onWebhookUrlChange('/webhook/sucksi-product-placement')}
              className="shrink-0 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              Reset Default
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
