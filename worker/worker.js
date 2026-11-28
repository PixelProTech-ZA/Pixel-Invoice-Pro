/**
 * Pixel Invoice Pro — AI proxy (Cloudflare Worker)
 *
 * Why this exists: the app is a static site on GitHub Pages, so any API key put in
 * its code is public. This Worker holds the OpenRouter key as a secret and forwards
 * only well-formed chat requests from your site.
 *
 * Secrets / variables (Worker → Settings → Variables and Secrets):
 *   OPENROUTER_API_KEY  (Secret, required)  your OpenRouter key
 *   APP_TOKEN           (Secret, recommended) any long random string; also paste it in the app
 *   ALLOWED_ORIGINS     (Variable, optional) comma-separated, default https://pixelprotech-za.github.io
 *   ALLOWED_MODELS      (Variable, optional) comma-separated model slugs; empty = any
 *   DEFAULT_MODEL       (Variable, optional) used if the app sends no model
 */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MAX_BODY_BYTES = 6 * 1024 * 1024; // room for a compressed receipt photo
const MAX_OUTPUT_TOKENS = 3000;

const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || 'https://pixelprotech-za.github.io')
      .split(',').map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get('Origin') || '';
    const originOk = allowed.includes(origin);

    const cors = {
      'Access-Control-Allow-Origin': originOk ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-App-Token',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405, cors);
    if (!originOk) return json({ error: 'Origin not allowed' }, 403, cors);

    // Origin headers can be faked by non-browser clients, so the token is the real gate.
    if (env.APP_TOKEN && request.headers.get('X-App-Token') !== env.APP_TOKEN) {
      return json({ error: 'Bad or missing app token' }, 401, cors);
    }
    if (!env.OPENROUTER_API_KEY) return json({ error: 'Worker is missing OPENROUTER_API_KEY' }, 500, cors);

    if (Number(request.headers.get('content-length') || 0) > MAX_BODY_BYTES) {
      return json({ error: 'Request too large' }, 413, cors);
    }

    let body;
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400, cors); }
    if (!Array.isArray(body.messages) || !body.messages.length) {
      return json({ error: 'messages[] required' }, 400, cors);
    }

    const model = body.model || env.DEFAULT_MODEL;
    if (!model) return json({ error: 'No model specified' }, 400, cors);
    if (env.ALLOWED_MODELS) {
      const ok = env.ALLOWED_MODELS.split(',').map((s) => s.trim()).filter(Boolean);
      if (ok.length && !ok.includes(model)) return json({ error: 'Model not allowed' }, 400, cors);
    }

    // Forward only the fields we expect — nothing else gets through.
    const payload = {
      model,
      messages: body.messages,
      tools: body.tools,
      tool_choice: body.tool_choice,
      temperature: Math.min(Math.max(Number(body.temperature ?? 0.3), 0), 1),
      max_tokens: Math.min(Number(body.max_tokens) || 1500, MAX_OUTPUT_TOKENS),
    };

    const upstream = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': allowed[0],
        'X-Title': 'Pixel Invoice Pro',
      },
      body: JSON.stringify(payload),
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  },
};
