export interface StreamProgressEvent {
  phase: string;
  current: number;
  total: number;
  percent: number;
  message: string;
}

export async function postJsonWithProgress(
  url: string,
  payload: Record<string, unknown>,
  fallbackError: string,
  options: {
    timeoutMs?: number;
    signal?: AbortSignal;
    onProgress?: (ev: StreamProgressEvent) => void;
  } = {}
): Promise<Record<string, unknown>> {
  const timeoutMs = options.timeoutMs ?? 120_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const forwardAbort = () => controller.abort();
  options.signal?.addEventListener('abort', forwardAbort, { once: true });

  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, streamProgress: true }),
      signal: controller.signal,
    });

    const contentType = (resp.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('ndjson') || !resp.body) {
      const data = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
      if (!resp.ok) {
        throw new Error(typeof data.error === 'string' && data.error ? data.error : fallbackError);
      }
      return data;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalData: Record<string, unknown> | null = null;

    while (true) {
      const { value, done } = await reader.read();
      if (value) {
        buffer += decoder.decode(value, { stream: !done });
        let nl = buffer.indexOf('\n');
        while (nl !== -1) {
          const line = buffer.slice(0, nl).trim();
          buffer = buffer.slice(nl + 1);
          if (line) {
            const parsed = JSON.parse(line) as {
              type?: string;
              phase?: string;
              current?: number;
              total?: number;
              percent?: number;
              message?: string;
              data?: Record<string, unknown>;
              error?: string;
            };
            if (parsed.type === 'progress') {
              options.onProgress?.({
                phase: String(parsed.phase || ''),
                current: Number(parsed.current || 0),
                total: Number(parsed.total || 1),
                percent: Number(parsed.percent || 5),
                message: String(parsed.message || ''),
              });
            } else if (parsed.type === 'error') {
              throw new Error(parsed.error || fallbackError);
            } else if (parsed.type === 'done') {
              finalData = parsed.data || {};
            }
          }
          nl = buffer.indexOf('\n');
        }
      }
      if (done) break;
    }

    if (buffer.trim()) {
      const parsed = JSON.parse(buffer.trim()) as {
        type?: string;
        data?: Record<string, unknown>;
        error?: string;
      };
      if (parsed.type === 'error') {
        throw new Error(parsed.error || fallbackError);
      }
      if (parsed.type === 'done') {
        finalData = parsed.data || {};
      }
    }

    if (!finalData) {
      throw new Error(fallbackError);
    }
    return finalData;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('استغرق الخادم وقتاً أطول من المعتاد. حاول مرة أخرى الآن.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}
