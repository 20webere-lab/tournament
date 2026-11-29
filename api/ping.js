/* =========================================================================
   api/ping.js — a minimal diagnostic endpoint, deliberately free of every
   thing the real function uses (no core.js require, no Upstash, no res.set).

   Purpose: it lives in the SAME Vercel project / build / runtime as
   api/tournament.js. Comparing the two endpoints isolates the failure:

     /api/ping 200  +  /api/tournament 500   =>  the platform works, the bug
                                                 is in the tournament function
     /api/ping 500  (opaque)                  =>  the problem is the build or
                                                 Vercel project config, not us

   It also reports the runtime facts we've been guessing about: the Node
   version, which Web globals exist, whether the Vercel res object exposes
   .status/.set/.json, and whether the Upstash env vars are set. All
   read-only and side-effect free. ---------------------------------------------------------------- */
'use strict';

exports.handler = async function (req, res) {
  const body = {
    ping: 'pong',
    ok: true,
    node: process.version,
    platform: process.platform,
    hasFetch: (typeof fetch),
    hasResponse: (typeof Response),
    hasURL: (typeof URL),
    res: {
      status: (typeof res.status),
      set: (typeof res.set),
      json: (typeof res.json),
      end: (typeof res.end)
    },
    env: {
      UPSTASH_REDIS_REST_URL: (process.env.UPSTASH_REDIS_REST_URL ? 'set' : 'unset'),
      UPSTASH_REDIS_REST_TOKEN: (process.env.UPSTASH_REDIS_REST_TOKEN ? 'set' : 'unset')
    }
  };

  // Use ONLY the two most fundamental res methods. No .set(), no Response.
  res.status(200).json(body);
};
