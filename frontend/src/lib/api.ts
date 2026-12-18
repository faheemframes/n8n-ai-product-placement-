import type { PipelineResponse, PlacementRequest } from '../types';

export const DEFAULT_WEBHOOK_URL =
  (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined) ||
  '/webhook/sucksi-product-placement';

export class WebhookRequestError extends Error {
  status?: number;
  responseBody?: PipelineResponse | null;
  isUnreachable: boolean;

  constructor(
    message: string,
    options: { status?: number; responseBody?: PipelineResponse | null; isUnreachable?: boolean } = {}
  ) {
    super(message);
    this.name = 'WebhookRequestError';
    this.status = options.status;
    this.responseBody = options.responseBody ?? null;
    this.isUnreachable = Boolean(options.isUnreachable);
  }
}

export async function triggerProductPlacementWorkflow(
  webhookUrl: string,
  payload: PlacementRequest,
  signal?: AbortSignal
): Promise<PipelineResponse> {
  let response: Response;

  try {
    response = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new WebhookRequestError('Request cancelled.', { isUnreachable: false });
    }
    throw new WebhookRequestError(
      'Could not reach the n8n webhook. Make sure n8n is running locally (docker compose up -d), the workflow is imported and Active, and the webhook URL matches.',
      { isUnreachable: true }
    );
  }

  let data: PipelineResponse | null = null;
  try {
    data = (await response.json()) as PipelineResponse;
  } catch {
    throw new WebhookRequestError(
      `n8n returned HTTP ${response.status} without valid JSON. Check that the workflow uses "Respond to Webhook" nodes and is active.`,
      { status: response.status, isUnreachable: response.status === 404 || response.status === 502 }
    );
  }

  if (!response.ok) {
    const message =
      data?.status_message ||
      `n8n webhook returned HTTP ${response.status}. Check the workflow execution log.`;
    throw new WebhookRequestError(message, {
      status: response.status,
      responseBody: data,
      isUnreachable: response.status === 404 || response.status === 502 || response.status === 503,
    });
  }

  return data;
}
