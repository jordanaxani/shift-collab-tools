/* values-alignment: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before values-alignment.js'); return; }
  SC.tags['values-alignment'] = 'shift-values-alignment';
/* <shift-values-alignment> Values Alignment, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-values-alignment')) return;
  const MARK = '__MARK__';
  const LANDS = [
    'I am going through the motions more than I am actually living my days.',
    "The version of success I worked toward doesn't fully make sense to me anymore.",
    "I can't tell if I'm exhausted, or just on the wrong path.",
    "I have good reasons for my choices, but I'm not sure they're my reasons.",
    "Something has shifted in me, but my life hasn't caught up yet."
  ];
  const THEN = [
    ['t1', 'What mattered most to you?', 'Security, being liked, proving myself'],
    ['t2', 'What were you moving toward?', 'A title, a house, stability'],
    ['t3', 'What did you need life to give you?', 'Approval, certainty, a plan']
  ];
  const NOW = [
    ['n1', 'What matters to you now?', 'Time, rest, real connection'],
    ['n2', 'What do you need life to give you that it isn’t?', 'Space, creativity, slower mornings']
  ];
  const REFLECT = [
    ['r1', 'What is one part of your life that was built for a version of you that no longer exists?'],
    ['r2', 'What would it look like to take one small step toward what actually matters to you now?']
  ];
  const MAX = 4;
  const blank = () => ({ land: -1, words: { t1: [], t2: [], t3: [], n1: [], n2: [] }, r1: '', r2: '' });
  const norm = w => w.trim().toLowerCase().replace(/[^a-z0-9À-ɏ ]/g, '').replace(/\s+/g, ' ');

  const CSS = `
.lands{display:grid;gap:8px}
.land{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:14px;border:1px solid var(--line2);background:#fff;font:300 16px/1.5 'Poppins',Arial,sans-serif;color:var(--ivy);transition:background .14s var(--ease)}
.land:hover{background:var(--cloudl)}
.land .dot{flex:none;width:20px;height:20px;border-radius:50%;border:1.5px solid var(--ivy);margin-top:2px;display:grid;place-items:center}
.land[aria-checked=true]{background:var(--ivy);color:var(--cloud);border-color:var(--ivy)}
.land[aria-checked=true] .dot{border-color:var(--peachl);background:var(--peachl)}
.land[aria-checked=true] .dot::after{content:'';width:8px;height:8px;border-radius:50%;background:var(--ivy)}
.land:focus-visible{outline:2px solid var(--ivy);outline-offset:3px}
.cols{display:grid;gap:clamp(16px,3vw,28px);grid-template-columns:minmax(0,1fr);margin-top:14px}
@media(min-width:880px){.cols{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.col h3{margin-bottom:4px}
.col .sub{color:var(--stone8);font-size:14.5px;margin:0 0 16px}
.q + .q{margin-top:18px}
.q > label{display:block;font-weight:500;font-size:15px;margin:0 0 8px}
.words{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border:1px solid var(--line2);border-radius:12px;padding:6px;background:#fff;min-height:52px}
.words:focus-within{outline:2px solid var(--ivy);outline-offset:2px}
.words input{all:unset;flex:1 1 140px;min-width:0;font:300 16px/1.5 'Poppins',Arial,sans-serif;color:var(--ivy);padding:6px 8px}
.words input::placeholder{color:var(--stone)}
.w{display:inline-flex;align-items:center;gap:4px;padding:5px 6px 5px 12px;border-radius:999px;background:var(--cloud05);font-size:14.5px;line-height:1.3}
.w.on{background:var(--peachl)}
.w button{all:unset;cursor:pointer;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;color:var(--ivy)}
.w button:hover{background:rgba(22,67,74,.1)}
.w button:focus-visible{outline:2px solid var(--ivy)}
.w button svg{width:12px;height:12px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round}
.hint{font-size:13px;color:var(--stone8);margin:6px 2px 0;max-width:none}
.cmp{margin-top:14px}
.venn{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);margin-top:6px}
@media(min-width:720px){.venn{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}}
.vb{border-radius:16px;padding:16px 18px;min-height:110px}
.vb.then{background:var(--cloud05)}
.vb.both{background:var(--peachl)}
.vb.now{background:var(--ivy);color:var(--cloud)}
.vb.now .label{color:var(--peachl)}
.vb .label{margin-bottom:10px}
.vb ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.vb li{padding:4px 12px;border-radius:999px;background:rgba(255,255,255,.7);font-size:14.5px}
.vb.now li{background:rgba(231,230,225,.14)}
.vb .empty{font-size:14px;opacity:.75;font-style:italic}
.read{margin-top:14px;font-size:15.5px;max-width:none}
.refl .q > label{font-weight:400;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(20px,2.4vw,24px);line-height:1.25;margin-bottom:10px}
.refl textarea{min-height:96px}
.close{margin-top:14px}
.close p{max-width:none;margin:0}
.close p + p{margin-top:8px}
`;

  class ShiftValuesAlignment extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    sets() {
      const w = this.s.words, thenW = [...w.t1, ...w.t2, ...w.t3], nowW = [...w.n1, ...w.n2];
      const nowKeys = new Set(nowW.map(norm)), thenKeys = new Set(thenW.map(norm));
      const uniq = arr => { const seen = new Set(); return arr.filter(x => { const k = norm(x); if (!k || seen.has(k)) return false; seen.add(k); return true; }); };
      return {
        both: uniq(thenW.filter(x => nowKeys.has(norm(x)))),
        thenOnly: uniq(thenW.filter(x => !nowKeys.has(norm(x)))),
        nowOnly: uniq(nowW.filter(x => !thenKeys.has(norm(x)))),
        both_keys: new Set(thenW.filter(x => nowKeys.has(norm(x))).map(norm)),
        any: thenW.length + nowW.length
      };
    }

    q(key, label, ph) {
      return `<div class="q"><label for="in-${key}">${label}</label><div class="words" data-box="${key}"><span class="list" id="list-${key}"></span><input type="text" id="in-${key}" data-in="${key}" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="${ph}"></div><p class="hint" id="hint-${key}"></p></div>`;
    }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Values <em>alignment</em>', "Burnout doesn't always come from doing too much. Sometimes it comes from living a life that no longer fits who you are. Compare what mattered to you then with what matters now, and see where they overlap and where they've drifted apart.", MARK)}
  <div class="card">
    <p class="label">1 · Start here</p><h3>Choose the one that lands <em>hardest</em></h3>
    <div class="lands" role="radiogroup" aria-label="The statement that lands hardest" style="margin-top:14px">${LANDS.map((t, i) => `<button type="button" class="land" role="radio" data-land="${i}" aria-checked="${s.land === i}"><span class="dot" aria-hidden="true"></span><span>${t}</span></button>`).join('')}</div>
  </div>
  <div class="cols">
    <div class="card col">
      <p class="label">2 · Then</p><h3>Who you were <em>building for</em></h3>
      <p class="sub">Think back to when you made the big choices that shaped your life now. Add up to ${MAX} words or short phrases for each. Press Enter or a comma after each one.</p>
      ${THEN.map(([k, l, p]) => this.q(k, l, `e.g. ${p}`)).join('')}
    </div>
    <div class="card col">
      <p class="label">3 · Now</p><h3>Who you are <em>today</em></h3>
      <p class="sub">Answer for the person you are right now, not who you think you should be. Same thing: up to ${MAX} words or phrases each.</p>
      ${NOW.map(([k, l, p]) => this.q(k, l, `e.g. ${p}`)).join('')}
    </div>
  </div>
  <div class="card cmp">
    <p class="label">4 · Side by side</p><h3>Where you've <em>drifted</em></h3>
    <div class="venn" id="venn"></div>
    <p class="read" id="read"></p>
  </div>
  <div class="card cmp refl">
    <p class="label">5 · Reflect</p>
    ${REFLECT.map(([k, l]) => `<div class="q"><label for="${k}">${l}</label><textarea id="${k}" data-r="${k}" autocomplete="off" placeholder="Write as much or as little as you like.">${SC.esc(s[k])}</textarea></div>`).join('')}
  </div>
  <div class="tint close">
    <p>Alignment isn't something you find once. It's something you come back to as you grow and change. The gaps you noticed today aren't failures. They're information.</p>
    <p><b style="font-weight:500">Bring this to your next therapy session.</b> Save it as a PDF and talk it through with your therapist.</p>
  </div>
  ${SC.foot('Adapted from the Shift Collab Values Alignment Worksheet.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.bind(); [...THEN, ...NOW].forEach(([k]) => this.drawWords(k)); this.update();
    }

    add(k, raw) {
      const list = this.s.words[k];
      const parts = raw.split(',').map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
      let full = false;
      for (const p of parts) {
        if (list.length >= MAX) { full = true; break; }
        if (!list.some(x => norm(x) === norm(p))) list.push(p.slice(0, 40));
      }
      this.drawWords(k, full); this.update();
    }

    drawWords(k, full) {
      const r = this.root, list = this.s.words[k], both = this.sets().both_keys;
      r.getElementById(`list-${k}`).innerHTML = list.map((w, i) => `<span class="w${both.has(norm(w)) ? ' on' : ''}">${SC.esc(w)}<button type="button" data-rm="${k}" data-i="${i}" aria-label="Remove ${SC.esc(w)}"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8"/></svg></button></span>`).join('');
      const inp = r.getElementById(`in-${k}`), def = [...THEN, ...NOW].find(x => x[0] === k);
      inp.placeholder = list.length >= MAX ? '' : list.length ? 'Add another' : `e.g. ${def[2]}`;
      inp.disabled = list.length >= MAX;
      r.getElementById(`hint-${k}`).textContent = list.length >= MAX ? `That's ${MAX}. Remove one to add another.` : full ? `Only ${MAX} fit here.` : '';
      r.getElementById(`list-${k}`).querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
        list.splice(+b.dataset.i, 1); this.drawWords(k); this.update(); r.getElementById(`in-${k}`).focus();
      }));
    }

    bind() {
      const r = this.root, s = this.s;
      r.querySelectorAll('[data-land]').forEach(b => b.addEventListener('click', () => {
        s.land = +b.dataset.land;
        r.querySelectorAll('[data-land]').forEach(x => x.setAttribute('aria-checked', +x.dataset.land === s.land));
        this.update();
      }));
      r.querySelectorAll('[data-in]').forEach(inp => {
        const k = inp.dataset.in;
        inp.addEventListener('keydown', e => {
          if ((e.key === 'Enter' || e.key === ',') && inp.value.trim()) { e.preventDefault(); this.add(k, inp.value); inp.value = ''; }
          else if (e.key === 'Enter') e.preventDefault();
          else if (e.key === 'Backspace' && !inp.value && s.words[k].length) { s.words[k].pop(); this.drawWords(k); this.update(); }
        });
        inp.addEventListener('input', () => { if (inp.value.includes(',')) { const v = inp.value; inp.value = ''; this.add(k, v); } });
        inp.addEventListener('blur', () => { if (inp.value.trim()) { this.add(k, inp.value); inp.value = ''; } });
      });
      r.querySelectorAll('[data-box]').forEach(box => box.addEventListener('click', e => { if (e.target === box) { const i = box.querySelector('input'); if (!i.disabled) i.focus(); } }));
      r.querySelectorAll('[data-r]').forEach(t => t.addEventListener('input', () => { s[t.dataset.r] = t.value; }));
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    update() {
      const r = this.root, st = this.sets();
      const box = (cls, label, arr, empty) => `<div class="vb ${cls}"><p class="label">${label}</p>${arr.length ? `<ul>${arr.map(x => `<li>${SC.esc(x)}</li>`).join('')}</ul>` : `<p class="empty">${empty}</p>`}</div>`;
      r.getElementById('venn').innerHTML = box('then', 'Only then', st.thenOnly, 'Your Then words show up here.') + box('both', 'Still true', st.both, 'Words you use for both show up here.') + box('now', 'Only now', st.nowOnly, 'Your Now words show up here.');
      let read = '';
      if (st.any) {
        if (!st.thenOnly.length && !st.nowOnly.length) read = '';
        else if (!st.both.length) read = "Nothing overlaps yet. That's common, and it says something. If a Then word still feels true, add it to Now too so it shows up as shared.";
        else read = `${st.both.length === 1 ? 'One thing has' : `${st.both.length} things have`} stayed with you. The rest is where you've grown, and where your life may not have caught up yet.`;
      }
      r.getElementById('read').textContent = read;
      // refresh overlap highlight on chips
      [...THEN, ...NOW].forEach(([k]) => r.getElementById(`list-${k}`).querySelectorAll('.w').forEach((el, i) => el.classList.toggle('on', st.both_keys.has(norm(this.s.words[k][i] || '')))));
    }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s, st = this.sets(), w = s.words;
      const list = arr => arr.length ? arr.map(SC.esc).join(', ') : '&nbsp;';
      SC.printSheet(SC.sheet('Values Alignment', `
<p class="lbl">The one that lands hardest</p><div class="box">${s.land >= 0 ? LANDS[s.land] : '&nbsp;'}</div>
<table><thead><tr><th style="width:50%">Then</th><th>Now</th></tr></thead><tbody>
<tr><td><b>What mattered most</b><br>${list(w.t1)}</td><td><b>What matters now</b><br>${list(w.n1)}</td></tr>
<tr><td><b>What I was moving toward</b><br>${list(w.t2)}</td><td><b>What I need that life isn't giving me</b><br>${list(w.n2)}</td></tr>
<tr><td><b>What I needed life to give me</b><br>${list(w.t3)}</td><td></td></tr>
</tbody></table>
<table><thead><tr><th>Only then</th><th>Still true</th><th>Only now</th></tr></thead><tbody><tr><td>${list(st.thenOnly)}</td><td>${list(st.both)}</td><td>${list(st.nowOnly)}</td></tr></tbody></table>
${REFLECT.map(([k, l]) => `<p class="lbl">${l}</p><div class="box" style="min-height:70px">${SC.nl(s[k]) || '&nbsp;'}</div>`).join('')}
<p>Alignment is something you come back to as you grow and change. Bring this to your next therapy session.</p>`, 'Adapted from the Shift Collab Values Alignment Worksheet'));
    }
  }
  customElements.define('shift-values-alignment', ShiftValuesAlignment);
})();

})();
