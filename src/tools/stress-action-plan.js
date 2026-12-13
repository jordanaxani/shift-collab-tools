/* stress-action-plan: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before stress-action-plan.js'); return; }
  SC.tags['stress-action-plan'] = 'shift-stress-plan';
/* <shift-stress-plan> Stress Action Plan, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-stress-plan')) return;
  const MARK = '__MARK__';
  const AS = [
    ['avoid', 'Avoid', 'Step away from stress you don’t need to carry.', 'e.g. Say no to the extra committee'],
    ['alter', 'Alter', 'Change the situation itself.', 'e.g. Ask my manager to move the deadline'],
    ['adapt', 'Adapt', 'Change your expectations or how you see it.', 'e.g. Aim for good enough on the weekly report'],
    ['accept', 'Accept', 'Make peace with what you can’t change.', 'e.g. Talk it through with a friend on Sunday']
  ];
  const MAXR = 8;
  const row = () => ({ id: Math.random().toString(36).slice(2, 8), what: '', rate: 0, a: '', step: '' });
  const blank = () => ({ rows: [row(), row(), row()] });

  const CSS = `
.chip[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.guide{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
@media(min-width:640px){.guide{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:980px){.guide{grid-template-columns:repeat(4,minmax(0,1fr))}}
.ga{background:var(--cloud05);border-radius:16px;padding:14px 16px}
.ga b{display:block;font:400 22px/1.2 'Cormorant Garamond',Georgia,serif;margin-bottom:4px}
.ga p{margin:0;font-size:14px;line-height:1.5;color:var(--stone8)}
.ask{margin:14px 0 0;font-size:14px;color:var(--ivy);max-width:none}
.rows{display:grid;gap:12px}
.st{border:1px solid var(--line);border-radius:18px;padding:16px;display:grid;gap:14px}
.st .top{display:flex;gap:10px;align-items:flex-start}
.st .n{flex:none;width:28px;height:28px;border-radius:50%;background:var(--ivy);color:var(--cloud);display:grid;place-items:center;font:500 13px/1 'Poppins',Arial,sans-serif;margin-top:8px}
.st .top input{flex:1;min-width:0}
.rm{all:unset;cursor:pointer;flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--stone8)}
.rm:hover{background:var(--cloudl);color:var(--ivy)}
.rm:focus-visible{outline:2px solid var(--ivy)}
.rm svg{width:14px;height:14px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.lab{display:block;font-weight:500;font-size:14px;margin:0 0 8px}
.rate{display:flex;align-items:center;gap:14px}
.rate input[type=range]{flex:1}
.rate output{flex:none;min-width:64px;text-align:right;font:300 30px/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums}
.rate output small{font:300 13px/1 'Poppins',Arial,sans-serif;color:var(--stone8)}
.rate output.none{font:300 13px/1.3 'Poppins',Arial,sans-serif;color:var(--stone8)}
.ahint{font-size:13.5px;color:var(--sandt);margin:8px 0 0;max-width:none;min-height:1.3em}
.add{margin-top:14px}
.plan{display:grid;gap:10px}
.pl{display:grid;gap:6px 14px;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.pl:first-child{border-top:0}
.pl .w{font-size:15.5px;overflow-wrap:anywhere}
.pl .w small{display:block;color:var(--stone8);font-size:13.5px;margin-top:2px}
.pl .tag{padding:4px 12px;border-radius:999px;background:var(--peachl);font:500 12.5px/1.3 'Poppins',Arial,sans-serif;white-space:nowrap}
.pl .tag.none{background:var(--cloud05);color:var(--stone8);font-weight:400}
.pl .bar{grid-column:1/-1;height:8px;border-radius:99px;background:var(--cloud05);overflow:hidden}
.pl .bar i{display:block;height:100%;border-radius:99px;background:var(--ivy)}
.sum{margin:0 0 10px;font-size:15px;max-width:none}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none}
`;

  class ShiftStressPlan extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Stress action <em>plan</em>', 'Name what is stressing you, rate how heavy each one feels, and choose how to respond using the four A’s: avoid, alter, adapt or accept. You end up with a short plan, sorted by what matters most.', MARK)}
  <div class="card">
    <p class="label">The four A’s</p>
    <div class="guide">${AS.map(([k, n, d]) => `<div class="ga"><b>${n}</b><p>${d}</p></div>`).join('')}</div>
    <p class="ask">Not sure which? Ask yourself in order: Can I avoid it? Can I change it? If not, can I change how I see it? If none of those, accept it.</p>
  </div>
  <div class="card">
    <p class="label">1 · Your stressors</p><h3>What’s weighing on <em>you?</em></h3>
    <p class="sub">Big or small. Work, home, health, money, people. One per box.</p>
    <div class="rows" id="rows"></div>
    <button class="btn ghost add" id="add" type="button">+ Add another stressor</button>
  </div>
  <div class="card">
    <p class="label">2 · Your plan</p><h3>Heaviest <em>first</em></h3>
    <div id="plan"></div>
  </div>
  ${SC.foot('Adapted from the Shift Collab Stress Action Worksheet, using the four A’s of stress management. Bring this to your next therapy session.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.drawRows(); this.drawPlan();
      r.getElementById('add').addEventListener('click', () => {
        if (this.s.rows.length >= MAXR) return;
        this.s.rows.push(row()); this.drawRows(); this.drawPlan();
        const ins = r.querySelectorAll('[data-what]'); ins[ins.length - 1].focus();
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    drawRows() {
      const r = this.root, s = this.s;
      r.getElementById('rows').innerHTML = s.rows.map((x, i) => {
        const A = AS.find(a => a[0] === x.a);
        return `<div class="st" data-row="${x.id}">
        <div class="top"><span class="n" aria-hidden="true">${i + 1}</span><input type="text" data-what="${x.id}" maxlength="90" autocomplete="off" aria-label="Stressor ${i + 1}" placeholder="${i ? 'Another stressor' : 'e.g. Too many deadlines at work'}" value="${SC.esc(x.what)}">${s.rows.length > 1 ? `<button class="rm" type="button" data-rm="${x.id}" aria-label="Remove stressor ${i + 1}"><svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12"/></svg></button>` : ''}</div>
        <div><label class="lab" for="rate-${x.id}">How heavy does it feel?</label><div class="rate"><input type="range" id="rate-${x.id}" data-rate="${x.id}" min="0" max="10" step="1" value="${x.rate}" style="--p:${x.rate * 10}%" aria-valuetext="${x.rate ? x.rate + ' out of 10' : 'Not rated'}"><output id="out-${x.id}" class="${x.rate ? '' : 'none'}">${x.rate ? `${x.rate}<small> /10</small>` : 'Slide to rate'}</output></div></div>
        <div><span class="lab" id="al-${x.id}">Action</span><div class="chips" role="radiogroup" aria-labelledby="al-${x.id}">${AS.map(([k, n]) => `<button type="button" class="chip" role="radio" data-a="${x.id}" data-v="${k}" aria-checked="${x.a === k}">${n}</button>`).join('')}</div><p class="ahint">${A ? A[2] : ''}</p></div>
        <div><label class="lab" for="step-${x.id}">One first step</label><input type="text" id="step-${x.id}" data-step="${x.id}" maxlength="120" autocomplete="off" placeholder="${A ? A[3] : 'Choose an action, then write one small step'}" value="${SC.esc(x.step)}"></div>
      </div>`;
      }).join('');
      const get = id => s.rows.find(x => x.id === id);
      r.querySelectorAll('[data-what]').forEach(i => i.addEventListener('input', () => { get(i.dataset.what).what = i.value; this.drawPlan(); }));
      r.querySelectorAll('[data-step]').forEach(i => i.addEventListener('input', () => { get(i.dataset.step).step = i.value; this.drawPlan(); }));
      r.querySelectorAll('[data-rate]').forEach(i => i.addEventListener('input', () => {
        const x = get(i.dataset.rate); x.rate = +i.value; const o = r.getElementById('out-' + x.id);
        o.className = x.rate ? '' : 'none'; o.innerHTML = x.rate ? `${x.rate}<small> /10</small>` : 'Slide to rate';
        i.style.setProperty('--p', x.rate * 10 + '%'); i.setAttribute('aria-valuetext', x.rate ? x.rate + ' out of 10' : 'Not rated'); this.drawPlan();
      }));
      r.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
        const x = get(b.dataset.a); x.a = x.a === b.dataset.v ? '' : b.dataset.v;
        const box = b.closest('.st'), A = AS.find(a => a[0] === x.a);
        box.querySelectorAll('[data-a]').forEach(c => c.setAttribute('aria-checked', c.dataset.v === x.a));
        box.querySelector('.ahint').textContent = A ? A[2] : '';
        box.querySelector('[data-step]').placeholder = A ? A[3] : 'Choose an action, then write one small step';
        this.drawPlan();
      }));
      r.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
        s.rows = s.rows.filter(x => x.id !== b.dataset.rm); this.drawRows(); this.drawPlan();
        r.getElementById('add').focus();
      }));
      const add = r.getElementById('add'); if (add) add.hidden = s.rows.length >= MAXR;
    }

    sorted() { return this.s.rows.filter(x => x.what.trim()).sort((a, b) => b.rate - a.rate); }

    drawPlan() {
      const list = this.sorted(), el = this.root.getElementById('plan');
      if (!list.length) { el.innerHTML = '<p class="empty">Your stressors show up here, heaviest first.</p>'; return; }
      const counts = AS.map(([k, n]) => [n, list.filter(x => x.a === k).length]).filter(c => c[1]);
      const sum = counts.length ? counts.map(([n, c]) => `${c} to ${n.toLowerCase()}`).join(', ') + '.' : '';
      el.innerHTML = (sum ? `<p class="sum">${sum}</p>` : '') + `<div class="plan">${list.map(x => {
        const A = AS.find(a => a[0] === x.a);
        return `<div class="pl"><div class="w">${SC.esc(x.what)}${x.step.trim() ? `<small>First step: ${SC.esc(x.step)}</small>` : ''}</div><span class="tag${A ? '' : ' none'}">${A ? A[1] : 'No action yet'}${x.rate ? ` · ${x.rate}/10` : ''}</span><span class="bar" aria-hidden="true"><i style="width:${x.rate * 10}%"></i></span></div>`;
      }).join('')}</div>`;
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const list = this.sorted();
      SC.printSheet(SC.sheet('Stress Action Plan', `
<table><thead><tr><th style="width:5%">#</th><th>Stressor</th><th class="n" style="width:11%">Rating</th><th style="width:13%">Action</th><th style="width:34%">First step</th></tr></thead><tbody>
${list.length ? list.map((x, i) => { const A = AS.find(a => a[0] === x.a); return `<tr style="vertical-align:top"><td>${i + 1}</td><td>${SC.esc(x.what)}</td><td class="n">${x.rate ? x.rate + ' / 10' : '·'}</td><td>${A ? A[1] : '·'}</td><td>${SC.esc(x.step) || '&nbsp;'}</td></tr>`; }).join('') : '<tr><td colspan="5">&nbsp;</td></tr>'}
</tbody></table>
<p class="lbl">The four A’s</p>
<table><tbody>${AS.map(([k, n, d]) => `<tr><td style="width:16%"><b style="font-weight:500">${n}</b></td><td>${d}</td></tr>`).join('')}</tbody></table>`, 'Adapted from the Shift Collab Stress Action Worksheet'));
    }
  }
  customElements.define('shift-stress-plan', ShiftStressPlan);
})();

})();
