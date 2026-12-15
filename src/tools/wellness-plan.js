/* wellness-plan: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before wellness-plan.js'); return; }
  SC.tags['wellness-plan'] = 'shift-wellness-plan';
(() => {
  if (customElements.get('shift-wellness-plan')) return;
  const MARK = '__MARK__';
  const SECS = [
    { k: 'trig', n: 4, part: 'Know your triggers', title: 'What tends to knock you <em>off balance?</em>',
      sub: 'Triggers are the people, places, situations, thoughts or habits that tend to bring old struggles back. Naming them makes them easier to avoid or plan for.',
      tip: 'Managing triggers can mean small changes to your routines, surroundings or relationships.',
      sug: ['Poor sleep', 'Work deadlines', 'Conflict with someone close', 'Money worries', 'Anniversaries or hard dates', 'Too much screen time', 'Skipping meals', 'Big changes'] },
    { k: 'signs', n: 4, part: 'Notice the early signs', title: 'How do you know something’s <em>off?</em>',
      sub: 'Early warning signs are changes in your thoughts, feelings or habits that tell you something’s slipping.',
      tip: 'The earlier you catch them, the easier it is to get back on track.',
      sug: ['Trouble sleeping', 'Pulling away from people', 'Feeling on edge', 'Losing interest in things', 'More irritable', 'Harder to focus', 'Eating differently', 'Cancelling plans'] },
    { k: 'care', n: 3, part: 'Everyday self-care', title: 'What keeps you <em>steady?</em>',
      sub: 'The things you do regularly to stay well.',
      tip: 'Pick things that can become habits, rather than big one-time efforts.',
      sug: ['Move my body', 'Regular bedtime', 'Eat regular meals', 'See a friend each week', 'Time outside', 'A hobby I enjoy', 'Screen-free evenings'] },
    { k: 'cope', n: 3, part: 'Go-to coping skills', title: 'What can you reach for when it’s <em>hard?</em>',
      sub: 'Skills you can use when something hard comes up.',
      tip: 'Practise them on good days so they’re easier to use on hard ones.',
      sug: ['A breathing exercise', 'Talk it through with someone', 'Step away for a break', 'Go for a walk', 'Write it down', 'Grounding with my senses', 'Listen to music'] }
  ];
  const blank = () => { const s = { reach: '' }; SECS.forEach(x => { s[x.k] = Array(x.n).fill(''); }); return s; };

  const CSS = `
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 14px}
.tip{font-size:14px;color:var(--sandt);margin:0 0 14px;max-width:none}
.slots{display:grid;gap:8px}
.slot{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;align-items:center}
.slot .n{width:28px;height:28px;border-radius:50%;background:var(--peachl);display:grid;place-items:center;font:500 13px/1 'Poppins',Arial,sans-serif}
.sug{margin-top:14px}
.sug .lab{font-size:13.5px;color:var(--stone8);margin:0 0 6px}
.chip{min-height:36px;padding:6px 14px;font-size:14px}
.prog{display:flex;align-items:center;gap:14px;margin:0 0 14px}
.prog .bar{flex:1;height:8px;border-radius:99px;background:var(--stone2);overflow:hidden}
.prog .bar i{display:block;height:100%;background:var(--ivy);border-radius:99px;transition:width .2s var(--ease)}
.prog span{font-size:14px;color:var(--stone8);white-space:nowrap}
.book{margin-top:14px;font-size:15px;max-width:none}
.book a{color:var(--ivy);font-weight:500;text-decoration:underline;text-decoration-color:var(--peach);text-decoration-thickness:2px;text-underline-offset:3px}
.sticky{position:sticky;top:12px;z-index:1}
`;

  class ShiftWellnessPlan extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Staying <em>well</em>', 'Your mental health needs regular care, just like your physical health. This plan helps you notice what tends to knock you off balance, catch the early signs that things are slipping, and know what to do about it. Fill it out with your therapist, and come back to it whenever you need to.', MARK)}
  <div class="prog" aria-live="polite"><div class="bar" aria-hidden="true"><i id="bar"></i></div><span id="pct"></span></div>
  ${SECS.map((x, si) => `<section class="card" data-sec="${x.k}" aria-labelledby="h-${x.k}">
    <p class="label">${si + 1} · ${x.part}</p><h3 id="h-${x.k}">${x.title}</h3>
    <p class="sub">${x.sub}</p><p class="tip">Tip: ${x.tip}</p>
    <div class="slots">${s[x.k].map((v, i) => `<div class="slot"><span class="n" aria-hidden="true">${i + 1}</span><input type="text" data-k="${x.k}" data-i="${i}" maxlength="120" autocomplete="off" aria-label="${x.part} ${i + 1}" value="${SC.esc(v)}"></div>`).join('')}</div>
    <div class="sug"><p class="lab" id="sl-${x.k}">Ideas to get you started. Tap one to add it.</p><div class="chips" role="group" aria-labelledby="sl-${x.k}">${x.sug.map(g => `<button type="button" class="chip" data-add="${x.k}">${SC.ICON.plus}${g}</button>`).join('')}</div></div>
  </section>`).join('')}
  <section class="card" aria-labelledby="h-reach">
    <p class="label">5 · When to reach back out</p><h3 id="h-reach">When is it time to <em>check in?</em></h3>
    <p class="sub">Ups and downs are part of life. But if things feel too intense, or last too long, it may be time to check back in with your therapist. What signs would tell you it’s time?</p>
    <textarea id="reach" maxlength="800" aria-labelledby="h-reach" placeholder="e.g. If my early signs last more than two weeks, or my coping skills stop helping">${SC.esc(s.reach)}</textarea>
    <p class="book">Ready to book? <a href="https://shift.janeapp.com" target="_blank" rel="noopener">Book a session with Shift Collab</a> any time.</p>
  </section>
  ${SC.foot('Based on Copeland, M. E., Action Planning for Prevention and Recovery (Wellness Recovery Action Plan), SAMHSA. Adapted from the Shift Collab Staying Well worksheet.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW)}`)}
</div>`;
      r.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => { s[i.dataset.k][+i.dataset.i] = i.value; this.prog(); }));
      r.getElementById('reach').addEventListener('input', e => { s.reach = e.target.value; this.prog(); });
      r.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.add, txt = b.textContent.trim(), arr = s[k];
        const sec = SECS.find(x => x.k === k);
        if (arr.some(v => v.trim().toLowerCase() === txt.toLowerCase())) return this.toast(`“${txt}” is already in ${sec.part.toLowerCase()}.`);
        const i = arr.findIndex(v => !v.trim());
        if (i < 0) return this.toast(`${sec.part} is full. Clear a line to swap one in.`);
        arr[i] = txt; const inp = r.querySelector(`[data-k="${k}"][data-i="${i}"]`); inp.value = txt;
        this.toast(`Added “${txt}”. You can edit it to make it yours.`); this.prog();
      }));
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
      this.prog();
    }

    prog() {
      const s = this.s, tot = SECS.reduce((a, x) => a + x.n, 0) + 1;
      const done = SECS.reduce((a, x) => a + s[x.k].filter(v => v.trim()).length, 0) + (s.reach.trim() ? 1 : 0);
      this.root.getElementById('bar').style.width = Math.round(done / tot * 100) + '%';
      this.root.getElementById('pct').textContent = `${done} of ${tot} filled in`;
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s;
      SC.printSheet(SC.sheet('Staying Well: My Wellness Plan', SECS.map(x => `<h2>${x.part}</h2>${s[x.k].map((v, i) => `<div class="box">${i + 1}. ${SC.esc(v)}</div>`).join('')}`).join('') +
        `<h2>When to reach back out</h2><div class="box" style="min-height:70px">${SC.nl(s.reach) || '&nbsp;'}</div><p>Ready to book? shift.janeapp.com. In crisis? Call or text 9-8-8, call 911 or go to your nearest emergency department.</p>`, 'Based on the Wellness Recovery Action Plan (Copeland, SAMHSA)'));
    }
  }
  customElements.define('shift-wellness-plan', ShiftWellnessPlan);
})();
})();
