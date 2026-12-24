// Makes a picture with AI Horde: volunteers let their computers draw for others, over the internet. Used by the slop machine and the card makers.
// One small picture at a time, asked for slowly. Terms: https://aihorde.net/terms
// pictureMaker(box, { idea: () => ({ title, prompt }) })          uses your prompt, or
// pictureMaker(box, { ask: 'Example', style: 'Portrait' })        shows a field to describe the picture
// Optional: use: blob => ..., width, height, url: the page to link to when the picture is shared. Needs share.js
function pictureMaker(box, { idea, ask, style, use, url = SITE, width = 768, height = 768 }) {
  const API = 'https://aihorde.net/api/v2/generate/', NOBODY = '0000000000', START = 'Make the picture';
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const MODELS = ['AlbedoBase XL (SDXL)', 'AlbedoBase XL 3.1', 'Juggernaut XL'];
  box.classList.add('horde');
  box.innerHTML = `${ask ? `<label>Describe the picture <input type="text" data-ask maxlength="300" autocomplete="off" placeholder="${esc(ask)}"></label>` : ''}
  <button type="button">${START}</button>
  <p class="said status" role="status"></p>
  <figure hidden></figure>
  <p class="small">Free, and made by volunteers of the <a href="https://aihorde.net">AI Horde</a>, who let their computers draw for you over the internet. You need to be 13 or older, and the pictures are not for NFTs.${ask ? ' Keep it friendly, and leave out real people and private details.' : ''} Without your own key, your prompt and picture are also shared with LAION.</p>
  <details>
    <summary>What is LAION, and how do I wait less?</summary>
    <p><strong><a href="https://laion.ai/about/">LAION</a></strong> is a non-profit that makes open datasets for AI research: big collections of pictures with descriptions, which AI models learn from. AI Horde shares every picture made without an account with them, together with its prompt.</p>
    <p><strong>Wait less:</strong> <a href="https://aihorde.net/register">get a free AI Horde key</a> and paste it here. With your own key we ask AI Horde not to share your picture with LAION.</p>
    <label>Your AI Horde key <input type="password" data-key autocomplete="off" spellcheck="false" placeholder="Empty is fine, you just wait longer"></label>
    <p>The key goes only to AI Horde. This page does not save it, so you paste it again next time.</p>
    <p><strong>Need kudos?</strong> Those are the points that move you up the queue. PM pacslim (<a href="https://x.com/RecognizesReal">Milscap on X</a>), who might share some. Send your AI Horde username with its number, like Name#1234, and never your key.</p>
  </details>`;
  const at = s => box.querySelector(s), button = at('button'), said = at('.said'), out = at('figure');
  let job = null;

  const horde = async (path, key, method = 'GET', body) => {
    const r = await fetch(API + path, { method, body: body && JSON.stringify(body), headers: { apikey: key, 'Content-Type': 'application/json', 'Client-Agent': 'fellowship-of-the-slop-toolkit:1:https://github.com/pacslim/fellowship-of-the-slop-toolkit' } });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(Error(d.message || 'error ' + r.status), { status: r.status });
    return d;
  };
  const drop = j => { horde('status/' + j.id, j.key, 'DELETE').catch(() => {}) };
  const minutes = s => s < 90 ? 'about a minute' : `about ${Math.round(s / 60)} minutes`;

  const wait = async j => {
    for (let pause = 5, misses = 0; ;) {
      if (!j.stop) await new Promise(r => { j.wake = r; setTimeout(r, pause * 1000) });
      if (j.stop || !box.isConnected) { j.stop = true; return drop(j) }
      let c;
      try { c = await horde('check/' + j.id, j.key); misses = 0 }
      catch (e) {
        if (e.status === 404) throw Error('the request expired before a volunteer was free');
        if (++misses > 4) throw e;
        pause = 20; continue;
      }
      if (j.stop) return drop(j);
      if (c.faulted) throw Error('a volunteer computer gave up');
      if (c.is_possible === false) { drop(j); throw Error('no volunteer has the right model running now') }
      if (c.done) return true;
      said.textContent = c.processing ? 'A volunteer is making your picture now.' : `In the queue at place ${c.queue_position}, ${minutes(c.wait_time)} to go. Keep this page open.`;
      pause = Math.min(20, Math.max(6, c.wait_time / 5));
    }
  };

  const make = async (j, { title, prompt }) => {
    said.textContent = 'Asking the volunteers.';
    const own = j.key !== NOBODY;
    j.id = (await horde('async', j.key, 'POST', {
      prompt: prompt + ' ### text, watermark, logo, blurry',
      params: { width, height, steps: 20, n: 1, cfg_scale: 7, sampler_name: 'k_euler_a', karras: true },
      nsfw: false, censor_nsfw: true, r2: true, shared: !own, models: MODELS
    })).id;
    if (!await wait(j)) return;
    const g = (await horde('status/' + j.id, j.key)).generations?.[0];
    if (!g) throw Error('no picture came back');
    if (g.censored) throw Error('a safety filter hid this one');
    // keep our own copy, because AI Horde's link stops working after a while
    const file = await fetch(g.img); if (!file.ok) throw Error('the picture could not be loaded');
    const blob = await file.blob(), img = new Image(width, height), cap = document.createElement('figcaption'), save = document.createElement('a'), share = document.createElement('button'), place = document.createElement('div');
    img.src = save.href = URL.createObjectURL(blob); img.alt = title;
    save.className = 'btn'; save.textContent = 'Save the picture';
    save.download = (title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80) || 'picture') + '.' + (blob.type.split('/')[1] || 'webp');
    cap.textContent = `${title}. Made by AI Horde volunteer ${g.worker_name} with ${g.model}.`;
    share.type = 'button'; share.className = 'main-btn primary'; share.textContent = 'Share the picture';
    const png = await asPng(blob, title);
    shareButton(share, place, () => ({ kind: 'picture', it: title, url, file: png }));
    out.replaceChildren(img, cap, share, ' ', save, place); out.hidden = false;
    await use?.(blob);
    said.textContent = use ? 'Your picture is ready, and it is on your card.' : 'Your picture is ready.';
  };

  button.onclick = async () => {
    if (job) { job.stop = true; job.wake?.(); said.textContent = 'Stopping.'; return }
    const words = ask && at('[data-ask]').value.trim();
    if (ask && !words) { said.textContent = 'Describe the picture first.'; return at('[data-ask]').focus() }
    const j = job = { key: at('[data-key]').value.trim() || NOBODY };
    button.textContent = 'Stop';
    try {
      await make(j, ask ? { title: words, prompt: `${style}. ${words.replaceAll('###', '')}` } : idea());
      if (j.stop) said.textContent = 'Stopped.';
    } catch (e) {
      said.textContent = e.name === 'TypeError' ? 'AI Horde cannot be reached. Check your connection and try again.' : `That did not work: ${e.message.replace(/\.$/, '')}. Try again later.`;
    }
    job = null; button.textContent = START;
  };
}
