/* Shared questionnaire engine. Inlined into tools at build time with the include marker. Uses window.ShiftTools as SC. */
  // Self-check questionnaires (PHQ-9, GAD-7, CBI): one engine, configured per tool.
  // cfg: { tag, title, lead, mark, stem, credit, sheetTitle, scales:{name:[[label,value]]},
  //        sections:[{key,title,sub,stem,skip,items:[{id,text,scale,alert}]}], after:{id,text,scale} ,
  //        result(state) -> { rows:[{label,score,max,bands:[[upTo,label]],band,text,shown}], alert, summary } }
  const SCREENER_CSS = `
.card + .card,.card + .res{margin-top:14px}
.stem{font:300 clamp(20px,2.5vw,24px)/1.35 'Cormorant Garamond',Georgia,serif;color:var(--ivy);margin:0 0 6px}
.prog{display:flex;align-items:center;gap:12px;margin:0 0 18px;font-size:13px;color:var(--stone8)}
.prog .bar{flex:1;height:6px;border-radius:99px;background:var(--cloud05);overflow:hidden}
.prog .bar i{display:block;height:100%;background:var(--peach);border-radius:99px;transition:width .2s var(--ease)}
.items{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.it{border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.it.done{border-color:transparent;background:var(--cloud05)}
.it .qt{display:flex;gap:12px;margin:0 0 12px;font-size:16px;line-height:1.5}
.it .num{flex:none;width:26px;height:26px;border-radius:50%;background:var(--ivy);color:var(--cloud);display:grid;place-items:center;font:500 12.5px/1 'Poppins',Arial,sans-serif;margin-top:1px}
.opts{display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr))}
@media(min-width:720px){.opts{grid-template-columns:repeat(var(--n),minmax(0,1fr))}}
.op{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:8px 10px;border-radius:12px;border:1px solid var(--line2);background:#fff;text-align:center;font:300 14px/1.3 'Poppins',Arial,sans-serif;color:var(--ivy);display:flex;align-items:center;justify-content:center;transition:background .14s var(--ease)}
.op:hover{background:var(--cloudl)}
.op[aria-checked=true],.op[aria-checked=true]:hover{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.op:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.skip{display:flex;align-items:center;gap:10px;margin:0 0 16px;font-size:15px;cursor:pointer;min-height:44px}
.skip input{width:20px;height:20px;accent-color:var(--ivy);margin:0}
.secoff .items{display:none}
.safe{background:var(--peachl);border-radius:16px;padding:16px 18px;margin:12px 0 0;font-size:15.5px;line-height:1.55}
.safe b{font-weight:500}
.safe a{color:var(--ivy);font-weight:500;white-space:nowrap}
.res{background:var(--ivy);color:var(--cloud);border-radius:24px;padding:clamp(20px,3.4vw,36px);box-shadow:var(--shm)}
.res .label{color:var(--peachl)}
.res h3{color:var(--cloud)}
.res h3 em{color:var(--peachl)}
.wait{opacity:.85;font-size:15.5px;margin:8px 0 0;max-width:none}
.row{padding:18px 0;border-top:1px solid rgba(231,230,225,.18)}
.row:first-of-type{border-top:0}
.rtop{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.rtop .numeral{font:300 clamp(48px,7vw,64px)/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums;color:var(--cloud)}
.rtop .of{font-size:14px;opacity:.7}
.rtop .band{margin-left:auto;padding:5px 14px;border-radius:999px;background:var(--peachl);color:var(--ivy);font:500 13px/1.3 'Poppins',Arial,sans-serif}
.rlab{font:500 12px/1.4 'Poppins',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--peachl);margin:0 0 8px}
.scale{position:relative;display:flex;gap:3px;margin:14px 0 6px;height:10px}
.scale span{border-radius:3px;background:rgba(231,230,225,.22)}
.scale span.on{background:var(--peach)}
.scale .mk{position:absolute;top:-5px;width:4px;height:20px;border-radius:2px;background:var(--cloud);transform:translateX(-50%)}
.ticks{display:flex;gap:3px;font-size:11.5px;opacity:.7}
.ticks span{text-align:center}
@media(max-width:520px){.ticks span:not(.on){visibility:hidden}}
.rtext{margin:12px 0 0;font-size:15.5px;line-height:1.6;max-width:62ch}
.res .safe{color:var(--ivy)}
.res .actions{margin-top:20px}
.res .btn{text-decoration:none;background:var(--peachl);border-color:var(--peachl);color:var(--ivy)}
.res .btn:hover{background:#fff;border-color:#fff}
.res .btn.ghost{background:transparent;border-color:var(--cloud);color:var(--cloud)}
.res .btn.ghost:hover{background:rgba(231,230,225,.12)}
.res .note{font-size:13.5px;opacity:.8;margin:16px 0 0;max-width:none}
`;
  const SAFE = `<div class="safe" role="alert"><b>You don't have to wait to get support.</b> If you're having thoughts of hurting yourself or that you'd be better off dead, call or text <a href="tel:988">9-8-8</a>, the Suicide Crisis Helpline, any time, day or night. If you're in immediate danger, call <a href="tel:911">911</a> or go to your nearest emergency department.</div>`;

  const screener = cfg => {
    if (customElements.get(cfg.tag)) return;
    const blankS = () => ({ a: {}, skip: {} });
    class Screener extends HTMLElement {
      constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blankS(); }
      connectedCallback() { SC.loadFonts(); this.render(); }
      get book() { return this.getAttribute('match-url') || this.getAttribute('booking-url') || SC.MATCH_URL || 'https://www.shiftcollab.com/start'; }
      items() { return cfg.sections.flatMap(sec => this.s.skip[sec.key] ? [] : sec.items); }
      render() {
        const r = this.root, s = this.s; let n = 0;
        const item = it => { n++; const sc = cfg.scales[it.scale]; return `<li class="it${it.id in s.a ? ' done' : ''}" id="it-${it.id}"><p class="qt"><span class="num" aria-hidden="true">${n}</span><span id="q-${it.id}">${it.text}</span></p><div class="opts" role="radiogroup" aria-labelledby="q-${it.id}" style="--n:${sc.length}">${sc.map(([l, v]) => `<button type="button" class="op" role="radio" data-q="${it.id}" data-v="${v}" aria-checked="${s.a[it.id] === v}" tabindex="${(s.a[it.id] ?? sc[0][1]) === v ? 0 : -1}">${l}</button>`).join('')}</div>${it.alert ? `<div id="alert-${it.id}"></div>` : ''}</li>`; };
        r.innerHTML = `<style>${SC.BASE_CSS}${SCREENER_CSS}${cfg.css || ''}</style>
<div class="wrap">
  ${SC.head(cfg.title, cfg.lead, cfg.mark)}
  ${cfg.sections.map((sec, i) => `<div class="card${s.skip[sec.key] ? ' secoff' : ''}" data-sec="${sec.key}">
    ${sec.title ? `<p class="label">${sec.title}</p>` : ''}<p class="stem">${sec.stem || cfg.stem}</p>${sec.sub ? `<p class="lead" style="font-size:15px;margin:0 0 14px">${sec.sub}</p>` : ''}
    ${sec.skip ? `<label class="skip"><input type="checkbox" data-skip="${sec.key}" ${s.skip[sec.key] ? 'checked' : ''}>${sec.skip}</label>` : ''}
    ${i === 0 ? `<div class="prog" aria-hidden="true"><span class="bar"><i id="bar"></i></span><span id="pct"></span></div>` : ''}
    <ol class="items">${sec.items.map(item).join('')}</ol>
  </div>`).join('')}
  ${cfg.after ? `<div class="card"><p class="stem" id="q-${cfg.after.id}" style="font-size:clamp(18px,2.2vw,21px)">${cfg.after.text}</p><div class="opts" role="radiogroup" aria-labelledby="q-${cfg.after.id}" style="--n:${cfg.scales[cfg.after.scale].length};margin-top:12px">${cfg.scales[cfg.after.scale].map(([l, v], j) => `<button type="button" class="op" role="radio" data-q="${cfg.after.id}" data-v="${v}" aria-checked="${s.a[cfg.after.id] === v}" tabindex="${(s.a[cfg.after.id] ?? 0) === v ? 0 : -1}">${l}</button>`).join('')}</div></div>` : ''}
  <div class="res" id="res" aria-live="polite"></div>
  ${SC.foot(cfg.credit, `<div class="actions"><button class="btn quiet" id="reset" type="button">Start over</button></div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
        this.bind(); this.update();
      }
      bind() {
        const r = this.root, s = this.s;
        r.querySelectorAll('.op').forEach(b => {
          b.addEventListener('click', () => this.pick(b));
          b.addEventListener('keydown', e => {
            const sib = [...b.parentElement.children], i = sib.indexOf(b);
            const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (d) { e.preventDefault(); const nb = sib[(i + d + sib.length) % sib.length]; nb.focus(); this.pick(nb); }
          });
        });
        r.querySelectorAll('[data-skip]').forEach(c => c.addEventListener('change', () => {
          s.skip[c.dataset.skip] = c.checked; c.closest('.card').classList.toggle('secoff', c.checked); this.update();
        }));
        r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blankS(); this.render(); }));
      }
      pick(b) {
        const s = this.s, q = b.dataset.q, v = +b.dataset.v;
        s.a[q] = v;
        b.parentElement.querySelectorAll('.op').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
        const li = this.root.getElementById('it-' + q); if (li) li.classList.add('done');
        this.update();
      }
      update() {
        const r = this.root, s = this.s, its = this.items(), done = its.filter(it => it.id in s.a).length;
        r.getElementById('bar').style.width = (its.length ? done / its.length * 100 : 0) + '%';
        r.getElementById('pct').textContent = `${done} of ${its.length} answered`;
        cfg.sections.forEach(sec => sec.items.forEach(it => { if (it.alert) { const el = r.getElementById('alert-' + it.id); const on = it.alert(s.a[it.id]); if (!!el.firstChild !== on) el.innerHTML = on ? SAFE : ''; } }));
        const res = r.getElementById('res'), out = cfg.result(s, its);
        if (done < its.length || !out) {
          res.innerHTML = `<p class="label">Your results</p><h3>Answer every question to see your <em>score</em></h3><p class="wait">${its.length - done} to go. Your answers stay on this page.</p>`;
          return;
        }
        const book = this.book;
        res.innerHTML = `<p class="label">Your results</p><h3>${cfg.resultTitle || 'What your answers <em>suggest</em>'}</h3>
          ${out.alert ? SAFE : ''}
          ${out.rows.map(row => this.rowHTML(row)).join('')}
          <p class="rtext" style="margin-top:18px">Answer a few short questions and we’ll match you with a Shift Collab therapist who fits what you’re looking for.</p>
          <p class="note">${cfg.notDx || 'This is a screening tool, not a diagnosis. Only a qualified health professional can diagnose a mental health condition. Your score is a starting point for a conversation.'}</p>
          <div class="actions">
            <a class="btn" href="${SC.esc(book)}" target="_top">Get matched with a therapist</a>
            <button class="btn ghost" id="pdf" type="button">${SC.ICON.download}Save my results as PDF</button>
          </div>`;
        res.querySelector('#pdf').addEventListener('click', () => this.savePDF(out));
      }
      rowHTML(row) {
        const segs = row.bands.map(([upTo, label], i) => ({ from: i ? row.bands[i - 1][0] : 0, upTo, label }));
        const pct = Math.min(100, row.discrete ? (row.score + .5) / (row.max + 1) * 100 : row.score / row.max * 100);
        return `<div class="row">${row.label ? `<p class="rlab">${row.label}</p>` : ''}
          <div class="rtop"><span class="numeral">${row.score}</span><span class="of">out of ${row.max}</span><span class="band">${row.band}</span></div>
          <div class="scale" aria-hidden="true">${segs.map(g => `<span class="${g.label === row.band ? 'on' : ''}" style="flex:${g.upTo - g.from}"></span>`).join('')}<i class="mk" style="left:${pct}%"></i></div>
          <div class="ticks" aria-hidden="true">${segs.map(g => `<span class="${g.label === row.band ? 'on' : ''}" style="flex:${g.upTo - g.from}">${g.label}</span>`).join('')}</div>
          <p class="rtext">${row.text}</p></div>`;
      }
      savePDF(out) {
        if (SC.inFrame) { const t = this.root.getElementById('toast'); if (t) t.textContent = SC.PREVIEW; }
        const s = this.s, its = this.items(), lab = (sc, v) => (cfg.scales[sc].find(o => o[1] === v) || ['·'])[0];
        const rows = out.rows.map(row => `<tr><td>${row.label || cfg.sheetTitle}</td><td class="n">${row.score} / ${row.max}</td><td>${row.band}</td></tr>`).join('');
        let n = 0;
        SC.printSheet(SC.sheet(cfg.sheetTitle, `
${out.alert ? `<div class="box" style="background:#F5CEB7;border:0">You noted thoughts of hurting yourself or being better off dead. Call or text 9-8-8 any time. In an emergency, call 911.</div>` : ''}
<table><thead><tr><th>Score</th><th class="n">Result</th><th>Range</th></tr></thead><tbody>${rows}</tbody></table>
<style>#sc-print-root .cmp td,#sc-print-root .cmp th{padding:3px 8px;font-size:9pt;line-height:1.3}#sc-print-root .cmp td:last-child{width:24%}</style><table class="cmp"><thead><tr><th style="width:5%">#</th><th>${cfg.stem}</th><th>Answer</th></tr></thead><tbody>
${its.map(it => `<tr><td>${++n}</td><td>${it.text}</td><td>${lab(it.scale, s.a[it.id])}</td></tr>`).join('')}
${cfg.after && cfg.after.id in s.a ? `<tr><td></td><td>${cfg.after.text}</td><td>${lab(cfg.after.scale, s.a[cfg.after.id])}</td></tr>` : ''}
</tbody></table>
<p style="font-size:9.5pt">This is a screening tool, not a diagnosis. Bring this to your therapist or doctor to talk it through.</p>`, cfg.credit));
      }
    }
    customElements.define(cfg.tag, Screener);
  };
