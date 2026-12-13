/* emotional-bank-account: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before emotional-bank-account.js'); return; }
  SC.tags['emotional-bank-account'] = 'shift-bank-account';
/* <shift-bank-account> Emotional Bank Account, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-bank-account')) return;
  const MARK = '__MARK__';
  const OFTEN = [['rarely', 'Rarely'], ['sometimes', 'Sometimes'], ['often', 'Often']];
  // From Shift Collab's 50 Ways to Recharge and Practice Self-Care, grouped.
  const IDEAS = {
    Mind: ['Journaling thoughts or feelings', 'Practicing meditation', 'Deep breathing exercises', 'Listening to an uplifting podcast', 'Reading for pleasure', 'Listing 3 things you’re thankful for', 'A short mindfulness exercise', 'Colouring or doodling', 'Self-compassion statements', 'Talking with a supportive friend or therapist'],
    Body: ['Napping or resting without guilt', 'Stretching or gentle yoga', 'Going for a walk outdoors', 'Dancing to your favourite music', 'Having a nourishing snack or meal', 'Taking a warm bath or shower', 'Progressive muscle relaxation', 'A light workout', 'Going to bed early'],
    Comfort: ['Lighting a scented candle', 'Calming music or nature sounds', 'A cozy tea or coffee ritual', 'Watching a comforting show', 'Wrapping up in a soft blanket', 'Spending time in silence', 'A skincare routine', 'Sitting in sunlight for a few minutes', 'A digital-free quiet hour'],
    Connection: ['Calling a loved one', 'Sending a kind text', 'Playing with a pet', 'Volunteering or an act of kindness', 'Joining a hobby group', 'Sharing a meal with someone you enjoy', 'Watching something funny', 'Writing a heartfelt card', 'Cooking or baking something you love', 'Playing a game or doing a puzzle'],
    Nature: ['Walking barefoot on grass or sand', 'Sitting near water', 'Going for a hike', 'Watching a sunrise or sunset', 'Stargazing', 'Tending to plants', 'Sitting under a tree', 'A mindful break outside']
  };
  const MAXA = 12, MAXT = 10;
  const id = () => Math.random().toString(36).slice(2, 8);
  const act = () => ({ id: id(), what: '', score: null, often: '' });
  const blank = () => ({ acts: [act(), act(), act()], tryList: [], cat: 'Mind' });

  const CSS = `
.chip[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.lab{display:block;font-weight:500;font-size:13.5px;margin:0 0 6px;color:var(--stone8)}
.acts{display:grid;gap:10px}
.a{border:1px solid var(--line);border-radius:16px;padding:14px;display:grid;gap:12px;grid-template-columns:minmax(0,1fr) auto}
@media(min-width:860px){.a{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto auto;align-items:end}}
.a .sc{display:grid;grid-template-columns:minmax(0,1fr) 34px;gap:10px;align-items:center;grid-column:1/-1}
@media(min-width:860px){.a .sc{grid-column:auto}}
.a .sc output{text-align:right;font:300 26px/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums}
.a .sc output.none{font:300 12px/1 'Poppins',Arial,sans-serif;color:var(--stone8)}
.a .of{grid-column:1/-1}
@media(min-width:860px){.a .of{grid-column:auto}}
.rm{all:unset;cursor:pointer;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--stone8);grid-row:1;grid-column:2}
@media(min-width:860px){.rm{grid-row:auto;grid-column:auto}}
.rm:hover{background:var(--cloudl);color:var(--ivy)}
.rm:focus-visible{outline:2px solid var(--ivy)}
.rm svg{width:13px;height:13px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.add{margin-top:14px}
.bal{display:grid;gap:clamp(16px,3vw,28px);grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){.bal{grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr)}}
.bars{display:grid;gap:10px}
.br{display:grid;grid-template-columns:minmax(0,1fr) 40px;gap:4px 12px;align-items:center;font-size:15px}
.br .t{overflow-wrap:anywhere}
.br .t small{color:var(--stone8);font-size:13px;margin-left:6px}
.br .v{text-align:right;font-variant-numeric:lining-nums tabular-nums}
.br .bar{grid-column:1/-1;height:10px;border-radius:99px;background:var(--cloud05);overflow:hidden}
.br .bar i{display:block;height:100%;border-radius:99px;background:var(--ivy)}
.br.gold .bar i{background:var(--peach)}
.tipbox{background:var(--ivy);color:var(--cloud);border-radius:18px;padding:18px 20px}
.tipbox .label{color:var(--peachl)}
.tipbox p{margin:0;font-size:15px;line-height:1.6;max-width:none}
.tipbox p + p{margin-top:10px}
.tipbox b{font-weight:500;color:var(--peachl)}
.cats{margin-bottom:12px}
.ideas{display:flex;flex-wrap:wrap;gap:6px}
.own{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.own input{flex:1 1 240px;min-width:0}
.picked{margin-top:18px}
.picked ol{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:6px}
.picked li{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:12px;background:var(--peachl);font-size:15px}
.picked li span{flex:1;min-width:0}
.picked li .rm{width:32px;height:32px;color:var(--ivy)}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none;margin:0}
.limit{font-size:13.5px;color:var(--sandt);margin:8px 0 0;max-width:none;min-height:1.3em}
`;

  class ShiftBankAccount extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Your emotional bank <em>account</em>', 'Think of your energy like a bank account. Stress, conflict and long days are withdrawals. The things that nourish you are deposits. List what fills you up, rate how nourishing each one is, and notice which deposits you have been skipping.', MARK)}
  <div class="card">
    <p class="label">1 · Your deposits</p><h3>What <em>nourishes</em> you?</h3>
    <p class="sub">Anything that leaves you feeling a bit more like yourself. Rate each from 0 (not at all) to 10 (deeply nourishing).</p>
    <div class="acts" id="acts"></div>
    <button class="btn ghost add" id="add" type="button">+ Add another activity</button>
  </div>
  <div class="card">
    <p class="label">2 · Your balance</p><h3>Most nourishing <em>first</em></h3>
    <div class="bal"><div id="bars"></div><div id="tip"></div></div>
  </div>
  <div class="card">
    <p class="label">3 · New deposits</p><h3>Ideas you’re willing to <em>try</em></h3>
    <p class="sub">Tap any that appeal, from Shift Collab’s 50 ways to recharge, or add your own. Choose up to ${MAXT}.</p>
    <div class="chips cats" role="radiogroup" aria-label="Kind of idea">${Object.keys(IDEAS).map(c => `<button type="button" class="chip" role="radio" data-cat="${c}" aria-checked="${s.cat === c}">${c}</button>`).join('')}</div>
    <div class="ideas" id="ideas" role="group" aria-label="Ideas"></div>
    <div class="own"><input type="text" id="own" maxlength="80" autocomplete="off" aria-label="Your own idea" placeholder="Your own idea"><button class="btn ghost" type="button" id="addown">Add</button></div>
    <p class="limit" id="limit" aria-live="polite"></p>
    <div class="picked" id="picked"></div>
  </div>
  ${SC.foot('Adapted from the Shift Collab Emotional Bank Account and 50 Ways to Recharge worksheets.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.drawActs(); this.balance(); this.drawIdeas(); this.drawPicked();
      r.getElementById('add').addEventListener('click', () => { if (s.acts.length >= MAXA) return; s.acts.push(act()); this.drawActs(); const w = r.querySelectorAll('[data-what]'); w[w.length - 1].focus(); });
      r.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { s.cat = b.dataset.cat; r.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-checked', x.dataset.cat === s.cat)); this.drawIdeas(); }));
      const own = r.getElementById('own'), addOwn = () => { const v = own.value.trim(); if (!v) return; if (this.addTry(v)) own.value = ''; own.focus(); };
      r.getElementById('addown').addEventListener('click', addOwn);
      own.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addOwn(); } });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    drawActs() {
      const r = this.root, s = this.s, get = x => s.acts.find(a => a.id === x);
      r.getElementById('acts').innerHTML = s.acts.map((a, i) => `<div class="a">
        <div><label class="lab" for="w-${a.id}">Activity ${i + 1}</label><input type="text" id="w-${a.id}" data-what="${a.id}" maxlength="80" autocomplete="off" placeholder="${['e.g. Morning walk with the dog', 'e.g. Coffee with a friend', 'e.g. Reading before bed'][i] || 'Another activity'}" value="${SC.esc(a.what)}"></div>
        <div class="sc"><div><label class="lab" for="s-${a.id}">Nourishment</label><input type="range" id="s-${a.id}" data-score="${a.id}" min="0" max="10" step="1" value="${a.score ?? 0}" style="--p:${(a.score ?? 0) * 10}%" aria-valuetext="${a.score == null ? 'Not rated' : a.score + ' out of 10'}"></div><output id="o-${a.id}" class="${a.score == null ? 'none' : ''}">${a.score ?? '·'}</output></div>
        <div class="of"><span class="lab" id="ol-${a.id}">How often lately?</span><div class="chips" role="radiogroup" aria-labelledby="ol-${a.id}">${OFTEN.map(([k, n]) => `<button type="button" class="chip" role="radio" data-often="${a.id}" data-v="${k}" aria-checked="${a.often === k}">${n}</button>`).join('')}</div></div>
        ${s.acts.length > 1 ? `<button class="rm" type="button" data-rm="${a.id}" aria-label="Remove activity ${i + 1}"><svg viewBox="0 0 13 13"><path d="M2 2l9 9M11 2l-9 9"/></svg></button>` : ''}
      </div>`).join('');
      r.querySelectorAll('[data-what]').forEach(i => i.addEventListener('input', () => { get(i.dataset.what).what = i.value; this.balance(); }));
      r.querySelectorAll('[data-score]').forEach(i => i.addEventListener('input', () => {
        const a = get(i.dataset.score); a.score = +i.value; i.style.setProperty('--p', a.score * 10 + '%'); i.setAttribute('aria-valuetext', a.score + ' out of 10');
        const o = r.getElementById('o-' + a.id); o.textContent = a.score; o.className = ''; this.balance();
      }));
      r.querySelectorAll('[data-often]').forEach(b => b.addEventListener('click', () => {
        const a = get(b.dataset.often); a.often = a.often === b.dataset.v ? '' : b.dataset.v;
        b.parentElement.querySelectorAll('[data-often]').forEach(x => x.setAttribute('aria-checked', x.dataset.v === a.often)); this.balance();
      }));
      r.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { s.acts = s.acts.filter(a => a.id !== b.dataset.rm); this.drawActs(); this.balance(); r.getElementById('add').focus(); }));
      r.getElementById('add').hidden = s.acts.length >= MAXA;
    }

    rated() { return this.s.acts.filter(a => a.what.trim() && a.score != null).sort((a, b) => b.score - a.score); }
    gold() { return this.rated().filter(a => a.score >= 7 && a.often === 'rarely'); }

    balance() {
      const r = this.root, list = this.rated(), gold = new Set(this.gold().map(a => a.id));
      r.getElementById('bars').innerHTML = list.length ? `<div class="bars">${list.map(a => `<div class="br${gold.has(a.id) ? ' gold' : ''}"><span class="t">${SC.esc(a.what)}${a.often ? `<small>${OFTEN.find(o => o[0] === a.often)[1].toLowerCase()}</small>` : ''}</span><span class="v">${a.score}</span><span class="bar" aria-hidden="true"><i style="width:${a.score * 10}%"></i></span></div>`).join('')}</div>` : '<p class="empty">Name an activity and rate it, and your balance shows up here.</p>';
      const g = this.gold(), top = list[0], avg = list.length ? list.reduce((t, a) => t + a.score, 0) / list.length : 0;
      let html = '';
      if (g.length) html += `<p><b>Untapped deposits:</b> ${g.map(a => SC.esc(a.what.trim())).join(', ')}. ${g.length === 1 ? 'It nourishes' : 'They nourish'} you a lot, but you rarely get to ${g.length === 1 ? 'it' : 'them'}. ${g.length === 1 ? 'This is' : 'These are'} the easiest place to start.</p>`;
      if (top && !g.some(a => a.id === top.id)) html += `<p>Your most nourishing deposit is <b>${SC.esc(top.what.trim())}</b>. When your account feels low, start there.</p>`;
      if (list.length >= 3 && avg < 5) html += '<p>Most of your list scores in the lower half. It may be worth trying a few new deposits below.</p>';
      r.getElementById('tip').innerHTML = html ? `<div class="tipbox"><p class="label">What stands out</p>${html}</div>` : '';
    }

    addTry(v) {
      const s = this.s, lim = this.root.getElementById('limit');
      if (s.tryList.some(x => x.toLowerCase() === v.toLowerCase())) return true;
      if (s.tryList.length >= MAXT) { lim.textContent = `That's ${MAXT}. Remove one to add another.`; return false; }
      lim.textContent = ''; s.tryList.push(v.slice(0, 80)); this.drawIdeas(); this.drawPicked(); return true;
    }

    drawIdeas() {
      const r = this.root, s = this.s;
      r.getElementById('ideas').innerHTML = IDEAS[s.cat].map(t => `<button type="button" class="chip" data-idea="${SC.esc(t)}" aria-pressed="${s.tryList.includes(t)}">${SC.esc(t)}</button>`).join('');
      r.querySelectorAll('[data-idea]').forEach(b => b.addEventListener('click', () => {
        const t = b.dataset.idea, i = s.tryList.indexOf(t);
        if (i >= 0) { s.tryList.splice(i, 1); r.getElementById('limit').textContent = ''; this.drawIdeas(); this.drawPicked(); } else this.addTry(t);
        const nb = [...r.querySelectorAll('[data-idea]')].find(x => x.dataset.idea === t); if (nb) nb.focus();
      }));
    }

    drawPicked() {
      const r = this.root, s = this.s;
      r.getElementById('picked').innerHTML = s.tryList.length ? `<span class="lab">I’m willing to try</span><ol>${s.tryList.map((t, i) => `<li><span>${SC.esc(t)}</span><button class="rm" type="button" data-unt="${i}" aria-label="Remove ${SC.esc(t)}"><svg viewBox="0 0 13 13"><path d="M2 2l9 9M11 2l-9 9"/></svg></button></li>`).join('')}</ol>` : '';
      r.querySelectorAll('[data-unt]').forEach(b => b.addEventListener('click', () => { s.tryList.splice(+b.dataset.unt, 1); r.getElementById('limit').textContent = ''; this.drawIdeas(); this.drawPicked(); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s, list = this.rated(), gold = new Set(this.gold().map(a => a.id));
      SC.printSheet(SC.sheet('Your Emotional Bank Account', `
<table><thead><tr><th>Activity</th><th class="n" style="width:16%">Nourishment</th><th style="width:20%">How often lately</th></tr></thead><tbody>
${list.length ? list.map(a => `<tr><td>${SC.esc(a.what)}${gold.has(a.id) ? ' <span style="color:#B36E48">(untapped)</span>' : ''}</td><td class="n">${a.score} / 10</td><td>${a.often ? OFTEN.find(o => o[0] === a.often)[1] : '·'}</td></tr>`).join('') : '<tr><td colspan="3">&nbsp;</td></tr>'}
</tbody></table>
<p class="lbl">Ideas I’m willing to try</p><div class="box">${s.tryList.map((t, i) => `${i + 1}. ${SC.esc(t)}`).join('<br>') || '&nbsp;'}</div>`, 'Adapted from the Shift Collab Emotional Bank Account worksheet'));
    }
  }
  customElements.define('shift-bank-account', ShiftBankAccount);
})();

})();
