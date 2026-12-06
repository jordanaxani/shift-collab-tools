/* unhelpful-thinking: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before unhelpful-thinking.js'); return; }
  SC.tags['unhelpful-thinking'] = 'shift-thinking-styles';
/* <shift-thinking-styles> Unhelpful Thinking Styles, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-thinking-styles')) return;
  const MARK = '__MARK__';
  // [key, name, what it is, example, question to ask]
  const STYLES = [
    ['allnothing', 'All or nothing', 'Seeing things in black and white, with no middle ground.', '“If I’m not perfect, I’m a total failure.”', 'Is there a middle ground? What would 70% look like?'],
    ['filter', 'Mental filter', 'Only noticing the evidence that fits a negative view.', '“One bad thing happened so everything is bad.”', 'What am I leaving out? What went okay, or well?'],
    ['conclusions', 'Jumping to conclusions', 'Mind reading, or predicting the future without the facts.', '“I know exactly what they think about me.”', 'What do I actually know? What else could be true?'],
    ['catastrophe', 'Catastrophising', 'Blowing things out of proportion, or expecting the worst.', '“Everything is falling apart!”', 'What is most likely to happen? Could I cope if it did?'],
    ['should', 'Should statements', 'Holding yourself or others to rigid rules.', '“I should be able to handle this on my own.”', 'Who says? What would I prefer, instead of what I must?'],
    ['emotional', 'Emotional reasoning', 'Treating a feeling as proof of a fact.', '“I feel useless, so I must be useless.”', 'If I felt calmer, would I see this differently?'],
    ['labelling', 'Labelling', 'Summing yourself or someone else up with one harsh word.', '“I’m an idiot.”', 'Would I say this to a friend? Is this one moment, or who I am?'],
    ['personal', 'Personalising', 'Taking the blame for things outside your control.', '“The meeting went badly because of me.”', 'What else played a part? How much was really mine?']
  ];
  const MAXT = 6;
  const th = () => ({ id: Math.random().toString(36).slice(2, 8), text: '', tags: [], alt: '' });
  const blank = () => ({ list: [th()], open: null });

  const CSS = `
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.guide{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
@media(min-width:640px){.guide{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1000px){.guide{grid-template-columns:repeat(4,minmax(0,1fr))}}
.gs{background:var(--cloud05);border-radius:16px;padding:14px 16px}
.gs b{display:block;font:400 21px/1.2 'Cormorant Garamond',Georgia,serif;margin-bottom:4px}
.gs p{margin:0;font-size:13.5px;line-height:1.5;color:var(--stone8)}
.gs i{display:block;margin-top:6px;font-size:13.5px;color:var(--ivy)}
.ths{display:grid;gap:12px}
.t{border:1px solid var(--line);border-radius:18px;padding:16px;display:grid;gap:14px}
.t .top{display:flex;gap:10px;align-items:flex-start}
.t .n{flex:none;width:28px;height:28px;border-radius:50%;background:var(--ivy);color:var(--cloud);display:grid;place-items:center;font:500 13px/1 'Poppins',Arial,sans-serif;margin-top:10px}
.t .top textarea{flex:1;min-width:0;min-height:58px}
.rm{all:unset;cursor:pointer;flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--stone8);margin-top:4px}
.rm:hover{background:var(--cloudl);color:var(--ivy)}
.rm:focus-visible{outline:2px solid var(--ivy)}
.rm svg{width:14px;height:14px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.lab{display:block;font-weight:500;font-size:14px;margin:0 0 8px}
.qs{display:grid;gap:6px;margin-top:10px}
.qs p{margin:0;max-width:none;font-size:14.5px;background:var(--peachl);border-radius:12px;padding:10px 14px}
.qs p b{font-weight:500}
.alt textarea{min-height:70px;border-color:var(--peach)}
.add{margin-top:14px}
.tally{display:grid;gap:10px}
.ty{display:grid;grid-template-columns:190px minmax(0,1fr) 28px;gap:12px;align-items:center;font-size:14.5px}
@media(max-width:520px){.ty{grid-template-columns:120px minmax(0,1fr) 24px;font-size:13.5px}}
.ty .bar{height:10px;border-radius:99px;background:var(--cloud05);overflow:hidden}
.ty .bar i{display:block;height:100%;border-radius:99px;background:var(--ivy)}
.ty .c{text-align:right;font-variant-numeric:lining-nums tabular-nums}
.top1{margin:14px 0 0;font-size:15px;max-width:none}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none;margin:0}
`;

  class ShiftThinkingStyles extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Unhelpful thinking <em>styles</em>', 'We all fall into thinking traps, especially when we are stressed or tired. Write down a thought that has been bothering you, spot which traps it falls into, and try a more balanced way of seeing it. Over a few thoughts, you will start to notice your patterns.', MARK)}
  <div class="card">
    <p class="label">Common thinking traps</p>
    <div class="guide">${STYLES.map(([k, n, d, e]) => `<div class="gs"><b>${n}</b><p>${d}</p><i>${e}</i></div>`).join('')}</div>
  </div>
  <div class="card">
    <p class="label">1 · Catch the thought</p><h3>What’s your mind <em>telling you?</em></h3>
    <p class="sub">Write the thought the way it sounds in your head. Then tap any traps it fits. There’s no wrong answer, and one thought can fit a few.</p>
    <div class="ths" id="ths"></div>
    <button class="btn ghost add" id="add" type="button">+ Add another thought</button>
  </div>
  <div class="card">
    <p class="label">2 · Your patterns</p><h3>Which traps show up <em>most</em></h3>
    <div id="tally"></div>
  </div>
  ${SC.foot('Adapted from the Shift Collab Unhelpful Thinking Styles worksheet and common cognitive behavioural therapy (CBT) thinking traps. Bring this to your next therapy session.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.draw(); this.tally();
      r.getElementById('add').addEventListener('click', () => {
        if (this.s.list.length >= MAXT) return;
        this.s.list.push(th()); this.draw(); this.tally();
        const t = r.querySelectorAll('[data-text]'); t[t.length - 1].focus();
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    qs(x) { return x.tags.map(k => STYLES.find(st => st[0] === k)).map(st => `<p><b>${st[1]}:</b> ${st[4]}</p>`).join(''); }

    draw() {
      const r = this.root, s = this.s, get = id => s.list.find(x => x.id === id);
      r.getElementById('ths').innerHTML = s.list.map((x, i) => `<div class="t">
        <div class="top"><span class="n" aria-hidden="true">${i + 1}</span><textarea data-text="${x.id}" aria-label="Thought ${i + 1}" maxlength="300" autocomplete="off" placeholder="${i ? 'Another thought' : 'e.g. I messed up that presentation. Everyone thinks I’m incompetent.'}">${SC.esc(x.text)}</textarea>${s.list.length > 1 ? `<button class="rm" type="button" data-rm="${x.id}" aria-label="Remove thought ${i + 1}"><svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12"/></svg></button>` : ''}</div>
        <div><span class="lab" id="tl-${x.id}">Which traps does it fit?</span><div class="chips" role="group" aria-labelledby="tl-${x.id}">${STYLES.map(([k, n]) => `<button type="button" class="chip" data-tag="${x.id}" data-v="${k}" aria-pressed="${x.tags.includes(k)}">${n}</button>`).join('')}</div><div class="qs" id="qs-${x.id}" aria-live="polite">${this.qs(x)}</div></div>
        <div class="alt"><label class="lab" for="alt-${x.id}">A more balanced thought</label><textarea id="alt-${x.id}" data-alt="${x.id}" maxlength="300" autocomplete="off" placeholder="e.g. A couple of slides were rough, but people asked good questions. I can tighten it next time.">${SC.esc(x.alt)}</textarea></div>
      </div>`).join('');
      r.querySelectorAll('[data-text]').forEach(t => t.addEventListener('input', () => { get(t.dataset.text).text = t.value; this.tally(); }));
      r.querySelectorAll('[data-alt]').forEach(t => t.addEventListener('input', () => { get(t.dataset.alt).alt = t.value; }));
      r.querySelectorAll('[data-tag]').forEach(b => b.addEventListener('click', () => {
        const x = get(b.dataset.tag), v = b.dataset.v, i = x.tags.indexOf(v);
        if (i >= 0) x.tags.splice(i, 1); else x.tags.push(v);
        b.setAttribute('aria-pressed', i < 0);
        r.getElementById('qs-' + x.id).innerHTML = this.qs(x); this.tally();
      }));
      r.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
        s.list = s.list.filter(x => x.id !== b.dataset.rm); this.draw(); this.tally(); r.getElementById('add').focus();
      }));
      r.getElementById('add').hidden = s.list.length >= MAXT;
    }

    counts() { return STYLES.map(([k, n]) => [n, this.s.list.filter(x => x.tags.includes(k)).length]).filter(c => c[1]).sort((a, b) => b[1] - a[1]); }

    tally() {
      const c = this.counts(), el = this.root.getElementById('tally');
      if (!c.length) { el.innerHTML = '<p class="empty">Tag a thought or two and your patterns show up here.</p>'; return; }
      const max = c[0][1], tops = c.filter(x => x[1] === max).map(x => x[0].toLowerCase());
      const n = this.s.list.filter(x => x.tags.length).length;
      el.innerHTML = `<div class="tally">${c.map(([nm, v]) => `<div class="ty"><span>${nm}</span><span class="bar" aria-hidden="true"><i style="width:${v / max * 100}%"></i></span><span class="c">${v}</span></div>`).join('')}</div>
        ${n > 1 && max > 1 ? `<p class="top1">Your most common trap so far: <b style="font-weight:500">${tops.join(' and ')}</b>. Knowing your go-to traps makes them easier to catch next time.</p>` : ''}`;
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const list = this.s.list.filter(x => x.text.trim() || x.alt.trim()), c = this.counts();
      SC.printSheet(SC.sheet('Unhelpful Thinking Styles', `
<table><thead><tr><th style="width:5%">#</th><th style="width:36%">The thought</th><th style="width:22%">Thinking traps</th><th>A more balanced thought</th></tr></thead><tbody>
${list.length ? list.map((x, i) => `<tr style="vertical-align:top"><td>${i + 1}</td><td>${SC.nl(x.text)}</td><td>${x.tags.map(k => STYLES.find(st => st[0] === k)[1]).join(', ') || '·'}</td><td>${SC.nl(x.alt) || '&nbsp;'}</td></tr>`).join('') : '<tr><td colspan="4">&nbsp;</td></tr>'}
</tbody></table>
${c.length ? `<p class="lbl">My patterns</p><div class="box">${c.map(([n, v]) => `${n}: ${v}`).join(' · ')}</div>` : ''}
<p class="lbl">Questions to ask a thinking trap</p>
<table><tbody>${STYLES.map(([k, n, d, e, q]) => `<tr><td style="width:24%"><b style="font-weight:500">${n}</b></td><td>${q}</td></tr>`).join('')}</tbody></table>`, 'Adapted from the Shift Collab Unhelpful Thinking Styles worksheet'));
    }
  }
  customElements.define('shift-thinking-styles', ShiftThinkingStyles);
})();

})();
