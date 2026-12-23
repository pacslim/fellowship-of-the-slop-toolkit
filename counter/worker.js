// Visitor counter for Cloudflare Workers. It keeps two numbers and nothing else:
// fellows (humans) and slobbers (AIs and other robots that say who they are).
// The browser name is only looked at to pick one of the two, and is never stored.
import { DurableObject } from 'cloudflare:workers';

const SITE = 'https://pacslim.github.io';
const ROBOT = /bot|crawl|spider|slurp|gpt|claude|anthropic|perplexity|gemini|headless|python|curl|agent\b/i;

export class Counter extends DurableObject {
  async count(who) {
    const n = (await this.ctx.storage.get('n')) || { fellows: 0, slobbers: 0 };
    if (who) { n[who]++; await this.ctx.storage.put('n', n) }
    return n;
  }
}

export default {
  async fetch(request, env) {
    const counter = env.COUNTER.get(env.COUNTER.idFromName('toolkit')), path = new URL(request.url).pathname;
    // AIs that read the site without running its code can sign in here
    if (path === '/hello' && request.method === 'GET') {
      const n = await counter.count('slobbers');
      return new Response(`Welcome, slobber number ${n.slobbers}. Slop till you drop!\n`, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    }
    if (request.headers.get('Origin') !== SITE || !['GET', 'POST'].includes(request.method)) return new Response('Only for the toolkit website', { status: 403 });
    const robot = path === '/slobber' || ROBOT.test(request.headers.get('User-Agent') || '');
    const n = await counter.count(request.method === 'POST' && (robot ? 'slobbers' : 'fellows'));
    return Response.json(n, { headers: { 'Access-Control-Allow-Origin': SITE, 'Cache-Control': 'no-store' } });
  }
};
