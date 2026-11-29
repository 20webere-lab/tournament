/* =========================================================================
   api/ping.js — a minimal, RUNTIME-PROOF diagnostic endpoint.

   It lives in the SAME Vercel project / build as api/tournament.js. Two jobs:

     1. Proving the platform works at all. It answers with ONLY the most
        primitive response primitives that exist on every possible Vercel
        runtime (raw Node ServerResponse, an Express-like res, OR an Edge/Web
        Request/Response), so a "works or not" verdict is independent of which
        of those it is.

     2. Reporting the ground truth we've been guessing about: which Node
        version, which Web globals exist, and — crucially — which methods the
        `res` object actually exposes (.status/.json vs .statusCode/.end).

   All read-only and side-effect free. ----------------------------------------------------------- */
'use strict';

export default function handler(req, res) {
  var body;
  try {
    body = {
      ok: true,
      node: (typeof process !== 'undefined' && process.version) || 'no-process',
      platform: (typeof process !== 'undefined' && process.platform) || 'n/a',
      hasFetch: (typeof fetch),
      hasResponse: (typeof Response),
      hasRequest: (typeof Request),
      hasURL: (typeof URL),
      reqType: Object.prototype.toString.call(req),
      resApi: {
        statusCode: (typeof res.statusCode),
        status:     (typeof res.status),
        json:       (typeof res.json),
        set:        (typeof res.set),
        setHeader:  (typeof res.setHeader),
        end:        (typeof res.end)
      },
      env: {
        UPSTASH_REDIS_REST_URL:    (typeof process !== 'undefined' && process.env && process.env.UPSTASH_REDIS_REST_URL)    ? 'set' : 'unset',
        UPSTASH_REDIS_REST_TOKEN:  (typeof process !== 'undefined' && process.env && process.env.UPSTASH_REDIS_REST_TOKEN)  ? 'set' : 'unset'
      }
    };
  } catch (e) {
    body = { ok: false, error: String(e), message: (e && e.message) || String(e) };
  }
  var text = JSON.stringify(body);

  // Case A: Edge / Web runtime — no `res`, but a `Response` global. Return it.
  if ((typeof res === 'undefined' || res === null) && typeof Response === 'function') {
    return new Response(text, { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  // Case B: Node runtime — raw ServerResponse OR Express-like res. Only these
  // three primitives are guaranteed present on both. If even these fail, the
  // runtime is something we didn't anticipate and the error below says so.
  try { res.statusCode = 200; } catch (e) { /* res.statusCode not settable */ }
  try { if (typeof res.setHeader === 'function') res.setHeader('Content-Type', 'application/json'); } catch (e) {}
  res.end(text);
};
