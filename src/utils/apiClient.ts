interface ApiFetchOptions {
  url: string;
  body: unknown;
  onStatusChange?: (status: string | null) => void;
}

function isServerStartingPage(rawText: string): boolean {
  const lower = rawText.toLowerCase();
  return (
    lower.includes('starting server') ||
    lower.includes('waking up') ||
    lower.includes('please wait while the server starts') ||
    lower.includes('server is starting')
  );
}

function isCookieCheckPage(response: Response, rawText: string): boolean {
  return (
    response.url.includes('__cookie_check') ||
    rawText.includes('__cookie_check') ||
    rawText.includes('aistudio_auth')
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function checkBackendHealthOnce(): Promise<boolean> {
  try {
    const res = await fetch(`/api/health?_=${Date.now()}`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache',
      },
    });
    const text = (await res.text()).trim();
    if (!res.ok || !text.startsWith('{')) {
      return false;
    }
    const parsed = JSON.parse(text) as { ok?: boolean };
    return parsed.ok === true;
  } catch {
    return false;
  }
}

async function waitForBackendReady(
  onStatusChange?: (status: string | null) => void
): Promise<boolean> {
  const maxChecks = 15;
  for (let i = 0; i < maxChecks; i++) {
    onStatusChange?.(
      i < 4
        ? 'Waking up server...'
        : 'Server is still starting up, retrying automatically...'
    );
    await delay(i === 0 ? 1200 : 1800);
    if (await checkBackendHealthOnce()) {
      // Brief settle pause before retrying the POST request
      await delay(350);
      return true;
    }
  }
  return false;
}

export function warmUpBackend(): void {
  void checkBackendHealthOnce();
}

export async function postApiJson<T extends { error?: string }>({
  url,
  body,
  onStatusChange,
}: ApiFetchOptions): Promise<T> {
  const maxAttempts = 4;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify(body),
      });
    } catch {
      if (attempt < maxAttempts - 1) {
        const ready = await waitForBackendReady(onStatusChange);
        if (ready) {
          onStatusChange?.(null);
          continue;
        }
      }
      throw new Error(
        'Could not reach the server. Please wait a few seconds and click Retry.'
      );
    }

    const contentType = response.headers.get('content-type') ?? '';
    const rawText = await response.text();
    const trimmed = rawText.trim();

    if (contentType.includes('application/json') || trimmed.startsWith('{')) {
      let parsed: T;
      try {
        parsed = JSON.parse(trimmed) as T;
      } catch {
        throw new Error('Received an unreadable response from the server. Please click Retry.');
      }

      if (!response.ok) {
        const isTransientOverload =
          response.status === 503 ||
          response.status === 429 ||
          Boolean(parsed.error?.toLowerCase().includes('high demand'));
        if (isTransientOverload && attempt < 2) {
          onStatusChange?.('Free-tier AI is briefly busy — retrying automatically...');
          await delay(2200 + attempt * 1500);
          continue;
        }
        throw new Error(parsed.error || `Request failed with status ${response.status}.`);
      }

      return parsed;
    }

    // Handle Cloud Run / AI Studio cold-start "Starting Server..." splash page transparently
    if (isServerStartingPage(rawText)) {
      if (attempt < maxAttempts - 1) {
        const ready = await waitForBackendReady(onStatusChange);
        if (ready) {
          onStatusChange?.(null);
          continue;
        }
      }
      throw new Error(
        'The server is waking up from sleep. Please wait a few seconds and click Retry.'
      );
    }

    if (isCookieCheckPage(response, rawText)) {
      throw new Error(
        'Your preview session needs cookies enabled to reach the backend. Open the app in a new tab or reload the page, then retry.'
      );
    }

    if (!response.ok) {
      if ((response.status === 502 || response.status === 503 || response.status === 504) && attempt < maxAttempts - 1) {
        onStatusChange?.('Reconnecting to server...');
        await delay(1500);
        continue;
      }
      throw new Error(
        `The server temporarily restarted (HTTP ${response.status}). Please click Retry.`
      );
    }

    throw new Error(
      'The server is still starting up. Please refresh the page or click Retry in a moment.'
    );
  }

  throw new Error('Could not reach the server. Please wait a moment and click Retry.');
}
