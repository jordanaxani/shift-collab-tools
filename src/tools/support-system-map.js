/* support-system-map: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before support-system-map.js'); return; }
  SC.tags['support-system-map'] = 'shift-support-map';
/* <shift-support-map> Support System Map, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-support-map')) return;
  const MARK = '__MARK__';
  const TYPES = [
    ['strategic', 'Strategic', 'Informational', 'Sees the whole board'],
    ['peer', 'Peer', 'Belonging', 'Same seat, no backstory needed'],
    ['operational', 'Operational', 'Instrumental', 'Carries real weight off your plate'],
    ['personal', 'Personal', 'Emotional', 'Knows you outside your title'],
    ['professional', 'Professional', 'Appraisal', 'Exists only for you']
  ];
  const blank = () => ({ who: {}, depth: {}, first: '', to: '', l1: '', l2: '', sent: false });
  const initials = n => n.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

  const CSS = `
.top{display:grid;gap:clamp(18px,3vw,32px);grid-template-columns:minmax(0,1fr)}
@media(min-width:880px){.top{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);align-items:start}.mapcard{position:sticky;top:16px}}
.mapcard svg{display:block;width:100%;max-width:440px;height:auto;margin:0 auto}
.note{font-size:13.5px;color:var(--stone8);margin-top:10px;max-width:none}
.rows{display:grid;gap:10px}
.row{background:#fff;border-radius:16px;padding:14px 16px;box-shadow:var(--sh);display:grid;gap:8px 14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:560px){.row{grid-template-columns:minmax(0,1fr) auto}}
.row .t b{font-weight:500;font-size:16px}
.row .t .label{margin:0 0 0 6px;display:inline}
.row .t small{display:block;font-size:13.5px;color:var(--stone8)}
.row input[type=text]{grid-column:1/-1;padding:10px 12px;font-size:15px}
.rate{display:flex;gap:6px;align-items:center}
.rate button{all:unset;box-sizing:border-box;cursor:pointer;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--line2);background:#fff;font:500 14px 'Poppins',Arial,sans-serif;color:var(--ivy)}
.rate button:hover{background:var(--cloudl)}
.rate button[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.rate button:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.stepcard{margin-top:14px}
.stepcard h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 14px}
.suggest{font-size:13.5px;color:var(--sand);margin-top:10px;max-width:none}
.msg{display:grid;gap:clamp(16px,3vw,28px);grid-template-columns:minmax(0,1fr)}
@media(min-width:880px){.msg{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.field label{display:block;font-weight:500;font-size:14px;margin:0 0 6px}
.field + .field{margin-top:14px}
.field textarea{min-height:76px}
.stuck{font-size:14px;color:var(--stone8);margin-top:14px}
.stuck i{color:var(--ivy)}
.bubble{background:var(--ivy);color:var(--cloud);border-radius:22px 22px 22px 6px;padding:20px 22px;font-size:17px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;min-height:120px}
.bubble .gap{color:var(--stonel);font-style:italic}
.sent{display:flex;align-items:center;gap:10px;margin-top:14px;font-weight:500;cursor:pointer;min-height:44px}
.sent input{width:22px;height:22px;accent-color:var(--ivy);margin:0}
.sentnote{font-size:14px;color:var(--ivy);max-width:none}
`;

  class ShiftSupportMap extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    suggestion() {
      const s = this.s, empty = TYPES.filter(([k]) => !(s.who[k] || '').trim());
      if (empty.length) return { k: empty[0][0], why: 'blank' };
      const rated = TYPES.filter(([k]) => s.depth[k]);
      if (!rated.length) return null;
      const lo = Math.min(...rated.map(([k]) => s.depth[k]));
      return { k: rated.find(([k]) => s.depth[k] === lo)[0], why: `the shallowest, at ${lo} out of 5` };
    }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Your support system <em>map</em>', "See who's really in your corner. Name one person for each of the five kinds of support, rate how deep each connection runs, choose the gap to work on first, and write a short message asking for help. If a box is blank, leave it blank. That blank is the most useful thing on the page.", MARK)}
  <div class="top">
    <div class="card mapcard"><div id="map"></div><div class="legend" style="justify-content:center;margin-top:6px"><span><i style="background:#16434A"></i>Thicker line = deeper connection</span><span><i style="background:#F5CEB7"></i>Gap</span></div></div>
    <div>
      <p class="label">1 · The five kinds of support</p>
      <div class="rows">${TYPES.map(([k, n, sub, d]) => `
        <div class="row">
          <div class="t"><b id="t-${k}">${n}</b><span class="label">${sub}</span><small>${d}</small></div>
          <div class="rate" role="radiogroup" aria-label="Depth of your ${n.toLowerCase()} connection, 1 to 5">${[1, 2, 3, 4, 5].map(v => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${s.depth[k] === v}" aria-label="${v}">${v}</button>`).join('')}</div>
          <input type="text" data-who="${k}" maxlength="40" autocomplete="off" aria-labelledby="t-${k}" placeholder="One name, or leave it blank" value="${SC.esc(s.who[k] || '')}">
        </div>`).join('')}
      </div>
      <p class="note">Rate the depth, not how much you like them. It counts when someone notices you've gone quiet, asks twice, and help arrives before you ask for it.</p>
    </div>
  </div>
  <div class="card stepcard">
    <p class="label">2</p><h3>Which box will you work on <em>first?</em></h3>
    <div class="chips" role="radiogroup" aria-label="Box to work on first">${TYPES.map(([k, n]) => `<button type="button" class="chip" role="radio" data-first="${k}" aria-checked="${s.first === k}" aria-pressed="${s.first === k}">${s.first === k ? SC.ICON.check : ''}${n}</button>`).join('')}</div>
    <p class="suggest" id="suggest"></p>
  </div>
  <div class="card stepcard">
    <p class="label">3</p><h3>Your two-line <em>message</em></h3>
    <p class="sub">Keep it short. Name the specific thing, then make the ask with a timeframe.</p>
    <div class="msg">
      <div>
        <div class="field"><label for="to">To</label><input type="text" id="to" maxlength="40" autocomplete="off" placeholder="Their first name" value="${SC.esc(s.to)}"></div>
        <div class="field"><label for="l1">Line 1 · Name the specific thing</label><textarea id="l1" data-m="l1" autocomplete="off" placeholder="I've been sitting with whether to take on the new role, and you're the person whose take I actually want.">${SC.esc(s.l1)}</textarea></div>
        <div class="field"><label for="l2">Line 2 · The ask, with a timeframe</label><textarea id="l2" data-m="l2" autocomplete="off" placeholder="Can I steal 20 minutes this week?">${SC.esc(s.l2)}</textarea></div>
        <p class="stuck">If you're stuck: <i>"I've been sitting with [the thing], and you're the person whose take I actually want. Can I steal 20 minutes this week?"</i></p>
      </div>
      <div>
        <p class="label">Preview</p>
        <div class="bubble" id="bubble"></div>
        <label class="sent"><input type="checkbox" id="sent" ${s.sent ? 'checked' : ''}>I sent it.</label>
        <p class="sentnote" id="sentnote"></p>
      </div>
    </div>
  </div>
  ${SC.foot('From The Company You Keep, a talk by Megan Rafuse, CEO and Co-Founder of Shift Collab. Revisit your map twice a year.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="copy" type="button">Copy message</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW + ' Copy works here.')}`)}
</div>`;
      this.bind(); this.update();
    }

    message(plain) {
      const s = this.s, parts = [];
      if (s.to.trim()) parts.push(`Hi ${s.to.trim()},`);
      if (s.l1.trim()) parts.push(s.l1.trim()); else if (!plain) parts.push('<span class="gap">Name the specific thing…</span>');
      if (s.l2.trim()) parts.push(s.l2.trim()); else if (!plain) parts.push('<span class="gap">Make the ask, with a timeframe…</span>');
      if (plain) return parts.join('\n');
      return parts.map(p => p.startsWith('<span') ? p : SC.esc(p)).join('\n');
    }

    bind() {
      const r = this.root, s = this.s;
      r.querySelectorAll('[data-who]').forEach(i => i.addEventListener('input', () => { s.who[i.dataset.who] = i.value; this.update(); }));
      r.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k, v = +b.dataset.v; s.depth[k] = s.depth[k] === v ? 0 : v;
        b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', s.depth[k] === +x.dataset.v));
        this.update();
      }));
      r.querySelectorAll('[data-first]').forEach(b => b.addEventListener('click', () => {
        s.first = b.dataset.first; const name = (s.who[s.first] || '').trim();
        if (name && !s.to.trim()) s.to = name.split(/\s+/)[0];
        this.render(); r.querySelector(`[data-first="${s.first}"]`).focus();
      }));
      r.getElementById('to').addEventListener('input', e => { s.to = e.target.value; this.update(); });
      r.querySelectorAll('[data-m]').forEach(t => t.addEventListener('input', () => { s[t.dataset.m] = t.value; this.update(); }));
      r.getElementById('sent').addEventListener('change', e => { s.sent = e.target.checked; this.update(); });
      r.getElementById('copy').addEventListener('click', async () => {
        if (!s.l1.trim() && !s.l2.trim()) return this.toast('Write your two lines first.');
        this.toast(await SC.copy(this.message(true)) ? 'Copied. Paste it into a text or email.' : 'Your browser blocked copying. Try Save as PDF instead.');
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    update() {
      const r = this.root, s = this.s, sug = this.suggestion();
      r.getElementById('map').innerHTML = this.mapSVG();
      r.getElementById('bubble').innerHTML = this.message(false);
      const name = k => TYPES.find(t => t[0] === k)[1];
      r.getElementById('suggest').textContent = sug ? `Suggested: ${name(sug.k)}, since it's ${sug.why}.` : '';
      r.getElementById('sentnote').textContent = s.sent ? 'Good. Come back to your map in six months and see what has changed.' : '';
    }

    mapSVG(forPrint) {
      const s = this.s, cx = 200, cy = 190, R = 128, font = 'Poppins,Arial,sans-serif';
      let lines = '', nodes = '';
      TYPES.forEach(([k, n], i) => {
        const a = (-90 + i * 72) * Math.PI / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        const who = (s.who[k] || '').trim(), d = s.depth[k] || 0, gap = !who;
        lines += gap ? `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#EEA880" stroke-width="1.5" stroke-dasharray="4 5"/>`
          : `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#16434A" stroke-opacity="${d ? 0.35 + d * 0.13 : 0.25}" stroke-width="${d ? 1.5 + d * 1.5 : 1.5}" stroke-linecap="round"/>`;
        nodes += gap ? `<circle cx="${x}" cy="${y}" r="28" fill="#FBE5D9" stroke="#EEA880" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="${font}" font-size="18" fill="#B36E48">?</text>`
          : `<circle cx="${x}" cy="${y}" r="28" fill="#fff" stroke="#16434A" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="${font}" font-size="14" font-weight="500" fill="#16434A">${SC.esc(initials(who))}</text>`;
        const top = y < cy - 60, ly = top ? y - 54 : y + 46;
        nodes += `<text x="${x}" y="${ly}" text-anchor="middle" font-family="${font}" font-size="12" font-weight="500" fill="#16434A">${n}</text>`;
        if (who) nodes += `<text x="${x}" y="${ly + 15}" text-anchor="middle" font-family="${font}" font-size="11" fill="#5C6C6A">${SC.esc(who.length > 16 ? who.slice(0, 15) + '…' : who)}${d ? ` · ${d}/5` : ''}</text>`;
      });
      return `<svg viewBox="0 0 400 400" role="img" aria-label="Support map: ${TYPES.map(([k, n]) => `${n} ${(s.who[k] || '').trim() ? (s.depth[k] ? `depth ${s.depth[k]}` : 'not rated') : 'blank'}`).join(', ')}" xmlns="http://www.w3.org/2000/svg">${lines}<circle cx="${cx}" cy="${cy}" r="34" fill="#16434A"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-size="20" fill="#E7E6E1">You</text>${nodes}</svg>`;
    }

    savePDF() {
      if (SC.inFrame) this.toast('Saving works once this is embedded on shiftcollab.com. Try Copy instead.');
      const s = this.s, first = TYPES.find(t => t[0] === s.first);
      SC.printSheet(SC.sheet('Your Support System Map', `
<div class="fig" style="margin:0 auto 6px;width:56%">${this.mapSVG(true)}</div>
<table><thead><tr><th>Kind of support</th><th>Who</th><th class="n">Depth</th></tr></thead><tbody>${TYPES.map(([k, n, sub]) => `<tr><td>${n} <span style="color:#5C6C6A">· ${sub}</span></td><td>${SC.esc((s.who[k] || '').trim()) || '<span style="color:#B36E48">Blank</span>'}</td><td class="n">${s.depth[k] ? s.depth[k] + ' / 5' : '·'}</td></tr>`).join('')}</tbody></table>
<p class="lbl">The box I'll work on first</p><div class="box">${first ? first[1] : '&nbsp;'}</div>
<p class="lbl">My two-line message</p><div class="box" style="font-size:12.5pt;line-height:1.6">${SC.nl(this.message(true)) || '&nbsp;'}</div>
<p>${s.sent ? '☑' : '☐'} I sent it. Revisit this map twice a year.</p>`, 'From The Company You Keep, a talk by Megan Rafuse, CEO and Co-Founder of Shift Collab'));
    }
  }
  customElements.define('shift-support-map', ShiftSupportMap);
})();

})();
