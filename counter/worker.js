// Visitor counter for Cloudflare Workers. It keeps two numbers and nothing else:
// fellows (humans) and slopperz (AIs and other robots that say who they are).
// The browser name is only looked at to pick one of the two, and is never stored.
// Brake against floods: the numbers can rise by at most MAX_PER_MINUTE in one minute, for everyone together.
// The Origin check keeps out other websites. It cannot stop someone who sends their own headers, so the brake does that job.
import { DurableObject } from 'cloudflare:workers';

const SITE = 'https://pacslim.github.io';
const MAX_PER_MINUTE = 300;
const ROBOT = /bot|crawl|spider|slurp|gpt|claude|anthropic|perplexity|gemini|headless|python|curl|agent\b/i;
const HEADERS = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

export class Counter extends DurableObject {
  async count(who) {
    const n = (await this.ctx.storage.get('n')) || { fellows: 0, slobbers: 0, minute: 0, hits: 0 };
    const minute = Math.floor(Date.now() / 60000);
    if (minute !== n.minute) { n.minute = minute; n.hits = 0 }
    if (who && n.hits < MAX_PER_MINUTE) { n[who]++; n.hits++; await this.ctx.storage.put('n', n) }
    return { fellows: n.fellows, slobbers: n.slobbers };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), counter = env.COUNTER.get(env.COUNTER.idFromName('toolkit'));
    // AIs that read the site without running its code can sign in here
    if (url.pathname === '/hello' && request.method === 'GET') {
      const n = await counter.count('slobbers');
      return new Response(`Welcome, slopperz number ${n.slobbers}. Slop till you drop!\n`, { headers: { ...HEADERS, 'X-Robots-Tag': 'noindex' } });
    }
    if (request.headers.get('Origin') !== SITE || !['GET', 'POST'].includes(request.method)) return new Response('Only for the toolkit website', { status: 403, headers: HEADERS });
    if (url.pathname !== '/' && url.pathname !== '/slobber') return new Response('Not here', { status: 404, headers: HEADERS });
    const robot = url.pathname === '/slobber' || ROBOT.test(request.headers.get('User-Agent') || '');
    const n = await counter.count(request.method === 'POST' && (robot ? 'slobbers' : 'fellows'));
    return Response.json(n, { headers: { ...HEADERS, 'Access-Control-Allow-Origin': SITE } });
  }
};
