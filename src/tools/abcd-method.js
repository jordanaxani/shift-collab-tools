/* abcd-method: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before abcd-method.js'); return; }
  SC.tags['abcd-method'] = 'shift-abcd';
(() => {
  if (customElements.get('shift-abcd')) return;
  const MARK = '__MARK__';
  const STEPS = [
    ['a', 'A', 'Activating event', 'What happened? What’s stressing you out?', 'e.g. My manager moved our check-in without saying why'],
    ['b', 'B', 'Beliefs', 'What are you telling yourself about it?', 'e.g. She’s unhappy with my work and I’m about to get let go'],
    ['c', 'C', 'Consequences', 'How are you feeling, and what are you doing (or wanting to do) because of those beliefs?', 'e.g. Anxious, can’t focus, rereading old emails for mistakes'],
    ['d', 'D', 'Dispute', 'What’s a more realistic, grounding way to see this? What would you say to a friend in the same spot?', 'e.g. Meetings move all the time. I don’t know why yet, and I can ask.']
  ];
  const TRAPS = ['All-or-nothing', 'Catastrophizing', 'Mind reading', 'Fortune telling', 'Should statements', 'Labelling', 'Taking it personally', 'Overgeneralizing', 'Discounting the positive'];
  const ASK = ['What’s the evidence for and against this thought?', 'Is there another way to explain what happened?', 'What’s most likely to happen, not the worst?', 'Will this matter in a week, a month, a year?', 'What would I say to a friend in the same spot?'];
  const MAX = 4;
  const item = () => ({ id: Math.random().toString(36).slice(2, 8), a: '', b: '', c: '', d: '', traps: [], before: 0, after: 0 });
  const blank = () => ({ items: [item()] });

  const CSS = `
.card + .card{margin-top:14px}
.ev{display:grid;gap:18px}
.ev + .ev{margin-top:14px}
.evh{display:flex;justify-content:space-between;align-items:center;gap:10px}
.st{display:grid;grid-template-columns:44px minmax(0,1fr);gap:14px}
.let{width:44px;height:44px;border-radius:50%;background:var(--peachl);display:grid;place-items:center;font:400 26px/1 'Cormorant Garamond',Georgia,serif;color:var(--ivy)}
.st.d .let{background:var(--ivy);color:var(--cloud)}
.st label,.st .lab{display:block;font-weight:500;font-size:15px;margin:0}
.st .q{font-size:14px;color:var(--stone8);margin:2px 0 8px}
.st textarea{min-height:88px}
.traps{margin-top:10px}
.traps .lab{font-weight:400;font-size:13.5px;color:var(--stone8);margin:0 0 6px}
.chip{min-height:36px;padding:6px 14px;font-size:14px}
.rate{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 14px;margin-top:12px}
.rate label{grid-column:1/-1;font-weight:400;font-size:13.5px;color:var(--stone8)}
.rate output{min-width:52px;text-align:right;font:300 26px/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums}
.ask{list-style:none;padding:0;margin:6px 0 10px;display:grid;gap:4px}
.ask li{position:relative;padding-left:18px;font-size:14px;color:var(--stone8)}
.ask li::before{content:'';position:absolute;left:0;top:.72em;width:10px;height:1px;background:var(--peach)}
.shift{margin-top:4px;padding:12px 16px;border-radius:14px;background:var(--cloud05);font-size:15px;max-width:none}
.rm{all:unset;cursor:pointer;font-size:14px;color:var(--stone8);padding:8px}
.rm:hover{color:var(--ivy);text-decoration:underline}
.rm:focus-visible{outline:2px solid var(--ivy)}
.add{margin-top:14px}
`;

  class ShiftAbcd extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('The ABCD <em>method</em>', 'Be reflective, not reactive. When something upsets you, it’s often not just the event but what you tell yourself about it that shapes how you feel and act. These four steps help you slow down and find a more balanced way to see things.', MARK)}
  <div id="list"></div>
  <button class="btn ghost add" id="add" type="button">+ Work through another event</button>
  ${SC.foot('Based on Ellis, A. (1962), Reason and Emotion in Psychotherapy. Adapted from the Shift Collab ABCD Method worksheet.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      this.draw();
      r.getElementById('add').addEventListener('click', () => {
        if (this.s.items.length >= MAX) return;
        this.s.items.push(item()); this.draw();
        const ts = r.querySelectorAll('[data-f="a"]'); ts[ts.length - 1].focus();
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    draw() {
      const r = this.root, s = this.s, multi = s.items.length > 1;
      r.getElementById('list').innerHTML = s.items.map((x, i) => `<section class="card ev" data-id="${x.id}" aria-label="Event ${i + 1}">
        <div class="evh"><p class="label" style="margin:0">${multi ? `Event ${i + 1}` : 'Work through it'}</p>${multi ? `<button class="rm" type="button" data-rm="${x.id}">Remove</button>` : ''}</div>
        ${STEPS.map(([k, L, n, q, ph]) => `<div class="st ${k}"><span class="let" aria-hidden="true">${L}</span><div>
          <label for="${k}-${x.id}">${n}</label><p class="q" id="q-${k}-${x.id}">${q}</p>
          ${k === 'd' ? `<ul class="ask">${ASK.map(a => `<li>${a}</li>`).join('')}</ul>` : ''}
          <textarea id="${k}-${x.id}" data-f="${k}" aria-describedby="q-${k}-${x.id}" maxlength="600" placeholder="${SC.esc(ph)}">${SC.esc(x[k])}</textarea>
          ${k === 'b' ? `<div class="traps"><p class="lab" id="tl-${x.id}">Spot any thinking traps? (optional)</p><div class="chips" role="group" aria-labelledby="tl-${x.id}">${TRAPS.map(t => `<button type="button" class="chip" data-trap="${t}" aria-pressed="${x.traps.includes(t)}">${t}</button>`).join('')}</div></div>` : ''}
          ${k === 'c' ? this.rate(x, 'before', 'How strong is the feeling?') : ''}
          ${k === 'd' ? this.rate(x, 'after', 'Reading your new thought, how strong is it now?') + `<p class="shift" aria-live="polite" data-shift>${this.shiftText(x)}</p>` : ''}
        </div></div>`).join('')}
      </section>`).join('');
      r.querySelectorAll('.ev').forEach(sec => {
        const x = s.items.find(y => y.id === sec.dataset.id);
        sec.querySelectorAll('[data-f]').forEach(t => t.addEventListener('input', () => { x[t.dataset.f] = t.value; }));
        sec.querySelectorAll('[data-trap]').forEach(b => b.addEventListener('click', () => {
          const t = b.dataset.trap; x.traps = x.traps.includes(t) ? x.traps.filter(y => y !== t) : [...x.traps, t];
          b.setAttribute('aria-pressed', x.traps.includes(t));
        }));
        sec.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => {
          const k = inp.dataset.r; x[k] = +inp.value; inp.style.setProperty('--p', x[k] * 10 + '%');
          inp.setAttribute('aria-valuetext', x[k] + ' out of 10'); sec.querySelector(`[data-o="${k}"]`).textContent = x[k];
          sec.querySelector('[data-shift]').textContent = this.shiftText(x);
        }));
        const rm = sec.querySelector('[data-rm]');
        if (rm) rm.addEventListener('click', () => { s.items = s.items.filter(y => y.id !== x.id); this.draw(); r.getElementById('add').focus(); });
      });
      r.getElementById('add').hidden = s.items.length >= MAX;
    }

    rate(x, k, lab) {
      return `<div class="rate"><label for="${k}-r-${x.id}">${lab}</label><input type="range" id="${k}-r-${x.id}" data-r="${k}" min="0" max="10" step="1" value="${x[k]}" style="--p:${x[k] * 10}%" aria-valuetext="${x[k]} out of 10"><output data-o="${k}">${x[k]}</output></div>`;
    }

    shiftText(x) {
      if (!x.before && !x.after) return 'Rate the feeling before and after to see what shifted.';
      if (!x.after) return `Started at ${x.before} out of 10. Rate it again once you’ve written your new thought.`;
      const d = x.before - x.after;
      return d > 0 ? `From ${x.before} to ${x.after}. That’s a ${d}-point drop. Even a small shift counts.` : d === 0 ? `Still at ${x.after}. That’s okay. Some feelings take time, and noticing them is a step.` : `Up from ${x.before} to ${x.after}. Hard moments can feel bigger when we look at them. Be gentle with yourself.`;
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const its = this.s.items;
      SC.printSheet(SC.sheet('The ABCD Method', its.map((x, i) => `${its.length > 1 ? `<h2>Event ${i + 1}</h2>` : ''}
${STEPS.map(([k, L, n]) => `<p class="lbl">${L} · ${n}</p><div class="box">${SC.nl(x[k]) || '&nbsp;'}${k === 'b' && x.traps.length ? `<br><span style="color:#5C6C6A">Thinking traps: ${x.traps.join(', ')}</span>` : ''}${k === 'c' && x.before ? `<br><span style="color:#5C6C6A">Feeling strength: ${x.before} / 10</span>` : ''}${k === 'd' && x.after ? `<br><span style="color:#5C6C6A">Feeling strength after: ${x.after} / 10</span>` : ''}</div>`).join('')}`).join(''), 'Based on Ellis, A. (1962). Reason and Emotion in Psychotherapy'));
    }
  }
  customElements.define('shift-abcd', ShiftAbcd);
})();
})();
