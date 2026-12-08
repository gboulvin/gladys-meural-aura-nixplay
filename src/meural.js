// -----------------------------------------------------------------------------
// Client of the Meural cloud API (Netgear Meural canvases).
//
// All the HTTP knowledge lives here, so the rest of the code only sees
// normalized frames: `{ id, name, awake }`. The endpoints below follow the
// community-documented Meural API; they could not be exercised against a live
// account while writing this integration, which is why every call is isolated
// in this file. Tests never touch the network: `fetch` is injectable.
// Never log the token or the password.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://api.meural.com/v0';
const REQUEST_TIMEOUT_MS = 10_000;

// Display states reported by the cloud that mean "not showing pictures".
const SLEEPING_STATUSES = ['sleeping', 'sleep', 'suspended', 'off'];

export class MeuralError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'MeuralError';
    this.status = status;
  }
}

/** Normalize one device of the cloud payload. */
export function normalizeFrame(raw) {
  const status = String(raw.status ?? '').toLowerCase();
  return {
    id: String(raw.id),
    name: String(raw.alias || raw.name || `Meural ${raw.id}`),
    awake: !SLEEPING_STATUSES.includes(status),
  };
}

export function createMeuralClient({ email, password, fetchImpl = globalThis.fetch }) {
  let token = null;

  async function request(path, { method = 'GET', body, authenticated = true } = {}, retried) {
    const headers = { Accept: 'application/json' };
    if (authenticated) {
      token ??= await login();
      headers.Authorization = `Token ${token}`;
    }
    if (body) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
    const response = await fetchImpl(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? new URLSearchParams(body).toString() : undefined,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.status === 401 && authenticated && !retried) {
      // Expired token: log in again once.
      token = null;
      return request(path, { method, body, authenticated }, true);
    }
    if (!response.ok) {
      throw new MeuralError(`Meural HTTP ${response.status}`, response.status);
    }
    return response.json();
  }

  async function login() {
    const result = await request(
      '/authenticate',
      { method: 'POST', body: { username: email, password }, authenticated: false },
      true,
    );
    if (!result?.token) {
      throw new MeuralError('Meural login returned no token');
    }
    return result.token;
  }

  return {
    /** Check the credentials. */
    async authenticate() {
      token = await login();
    },
    /** All the frames of the account. */
    async listFrames() {
      const result = await request('/user/devices');
      return (result?.data ?? []).map(normalizeFrame);
    },
    /** Wake a frame (true) or put it to sleep (false). */
    async setAwake(frameId, awake) {
      await request(`/devices/${encodeURIComponent(frameId)}/${awake ? 'resume' : 'suspend'}`, {
        method: 'POST',
      });
    },
  };
}
