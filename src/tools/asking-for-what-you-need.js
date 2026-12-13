/* asking-for-what-you-need: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before asking-for-what-you-need.js'); return; }
  SC.tags['asking-for-what-you-need'] = 'shift-dear-script';
/* <shift-dear-script> Asking for What You Need (DEAR), Tools by Shift Collab */
(() => {
  if (customElements.get('shift-dear-script')) return;
  const MARK = '__MARK__';
  const PARTS = [
    { k: 'd', l: 'D', name: 'Describe', stem: "I've noticed that", tip: 'Describe the situation. Stay factual and keep "you" statements to a minimum.', ph: 'the dishes have been piling up on weeknights' },
    { k: 'e', l: 'E', name: 'Express', stem: "I'm feeling", tip: "Name the emotion. You don't need to explain or justify it.", ph: 'stretched thin and a bit frustrated' },
    { k: 'a', l: 'A', name: 'Assert', stem: 'I need', tip: "Be concrete and direct. Keep it about your need, since you can't control how someone else feels.", ph: 'us to split the dishes, alternating nights' },
    { k: 'r', l: 'R', name: 'Reinforce', stem: 'And by doing this,', tip: 'Share what they gain by meeting your need.', ph: "our evenings will feel calmer, and I'll have more energy for us" }
  ];
  // Gentle coaching nudges, taken from the worksheet's own guidance.
  const NUDGES = {
    d: [[/\byou (always|never)\b/i, 'Words like "always" and "never" can sound like blame. Try naming one specific time instead.'], [/\b(you|you're|your)\b/i, 'Tip: the worksheet suggests fewer "you" statements here. Can you describe it from what you noticed?']],
    e: [[/\bbecause\b/i, "You don't need to explain why you feel this way. The feeling on its own is enough."], [/\b(that you|like you)\b/i, 'Try naming a feeling word (hurt, worried, overwhelmed) rather than a judgment about them.']],
    a: [[/\b(maybe|kind of|sort of|just|if it's not too much)\b/i, 'Softeners like "maybe" or "just" can blur the ask. Being direct is kind, too.']],
    r: []
  };

  const CSS = `
.grid{display:grid;gap:clamp(18px,3vw,32px);grid-template-columns:minmax(0,1fr)}
@media(min-width:900px){.grid{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:start}.side{position:sticky;top:16px}}
.parts{display:grid;gap:12px}
.part{display:grid;grid-template-columns:44px minmax(0,1fr);gap:4px 16px;background:#fff;border-radius:20px;padding:18px 20px;box-shadow:var(--sh)}
.letter{grid-row:1/4;font:300 54px/0.9 'Cormorant Garamond',Georgia,serif;color:var(--ivy);text-align:center}
.letter i{display:block;font:500 11px/1.2 'Poppins',Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--stone8);font-style:normal;margin-top:6px}
.part label{font-weight:500;font-size:15px}
.part .tip{font-size:13.5px;color:var(--stone8)}
.stem{display:flex;align-items:flex-start;gap:0;border:1px solid var(--line2);border-radius:12px;background:#fff;margin-top:6px}
.stem:focus-within{outline:2px solid var(--ivy);outline-offset:2px}
.stem span{padding:12px 0 12px 14px;color:var(--stone8);white-space:nowrap;font-size:16px}
.stem textarea{border:0;min-height:52px;padding-left:6px;resize:vertical;outline:0;flex:1}
@media(max-width:600px){.stem{flex-direction:column}.stem span{padding:10px 14px 0;font-size:14px}.stem textarea{padding-left:14px;width:100%}.part{grid-template-columns:32px minmax(0,1fr);padding:16px}.letter{font-size:40px}}
.nudge{font-size:13px;color:var(--sandt);margin-top:6px;min-height:0}
.nudge:empty{display:none}
.side .card h3{margin-bottom:6px}
.bubble{position:relative;background:var(--ivy);color:var(--cloud);border-radius:22px 22px 22px 6px;padding:20px 22px;font-size:17px;line-height:1.6;margin:14px 0 6px;white-space:pre-wrap;overflow-wrap:anywhere}
.bubble .gap{color:var(--stonel);font-style:italic}
.meta{font-size:13px;color:var(--stone8)}
.to{margin-top:16px}
.to label{display:block;font-weight:500;font-size:14px;margin-bottom:6px}
.check{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:6px;font-size:14px;color:var(--stone8)}
.check li{display:flex;gap:8px;align-items:flex-start}
.check li svg{width:16px;height:16px;stroke:var(--stonel);stroke-width:2.2;fill:none;flex:none;margin-top:3px;stroke-linecap:round;stroke-linejoin:round}
.check li.ok{color:var(--ivy)}
.check li.ok svg{stroke:var(--ivy)}
.side .actions{margin-top:16px}
`;
  const blank = () => ({ d: '', e: '', a: '', r: '', to: '' });

  class ShiftDearScript extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.v = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    script(forCopy) {
      const v = this.v, out = [];
      if (v.to.trim()) out.push(`Hi ${v.to.trim()},`);
      PARTS.forEach(p => {
        const t = v[p.k].trim().replace(/[.\s]+$/, '');
        if (t) out.push(`${p.stem} ${t}.`);
        else if (!forCopy) out.push(`<span class="gap">${p.stem}…</span>`);
      });
      return forCopy ? out.join(' ').replace(/^(Hi [^,]+,) /, '$1\n\n') : out.map((s, i) => (i === 0 && v.to.trim() ? SC.esc(s) + '\n\n' : (s.startsWith('<span') ? s : SC.esc(s)) + ' ')).join('').trim();
    }

    render() {
      const r = this.root, v = this.v;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Asking for what you <em>need</em>', 'Asking for something in a relationship can feel hard. The DEAR skill gives you a simple shape for it. Fill in the four parts and we\'ll put your words together into something you can say or send.', MARK)}
  <div class="grid">
    <div class="parts">${PARTS.map(p => `
      <div class="part">
        <div class="letter" aria-hidden="true">${p.l}</div>
        <label for="f-${p.k}">${p.name}</label>
        <p class="tip">${SC.esc(p.tip)}</p>
        <div><div class="stem"><span aria-hidden="true">${SC.esc(p.stem)}</span><textarea id="f-${p.k}" data-k="${p.k}" rows="2" autocomplete="off" aria-describedby="n-${p.k}" placeholder="${SC.esc(p.ph)}">${SC.esc(v[p.k])}</textarea></div>
        <p class="nudge" id="n-${p.k}" aria-live="polite"></p></div>
      </div>`).join('')}
    </div>
    <div class="side">
      <div class="card">
        <h3>Your <em>script</em></h3>
        <p class="meta">Updates as you type. Say it out loud once or twice so it sounds like you.</p>
        <div class="to"><label for="f-to">Who is it for? (optional)</label><input type="text" id="f-to" maxlength="40" autocomplete="off" placeholder="First name" value="${SC.esc(v.to)}"></div>
        <div class="bubble" id="bubble"></div>
        <ul class="check" id="check" aria-label="Parts filled in"></ul>
        <div class="actions">
          <button class="btn" id="copy" type="button">Copy script</button>
          <button class="btn ghost" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
          <button class="btn quiet" id="reset" type="button">Start over</button>
        </div>
        ${SC.toastEl(SC.PREVIEW + ' Copy works here.')}
      </div>
    </div>
  </div>
  ${SC.foot('Based on the DEAR MAN skill from Dialectical Behaviour Therapy (Linehan).')}
</div>`;
      this.bind(); this.update();
    }

    bind() {
      const r = this.root;
      r.querySelectorAll('textarea[data-k]').forEach(t => t.addEventListener('input', () => { this.v[t.dataset.k] = t.value; this.update(); }));
      r.getElementById('f-to').addEventListener('input', e => { this.v.to = e.target.value; this.update(); });
      r.getElementById('copy').addEventListener('click', async () => {
        if (!PARTS.some(p => this.v[p.k].trim())) return this.toast('Fill in at least one part first.');
        this.toast(await SC.copy(this.script(true)) ? 'Copied. Paste it into a text or note, or keep it handy for the conversation.' : 'Your browser blocked copying. Try Save as PDF instead.');
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.v = blank(); this.render(); }));
    }

    update() {
      const r = this.root, v = this.v;
      r.getElementById('bubble').innerHTML = this.script(false);
      PARTS.forEach(p => {
        const hit = (NUDGES[p.k] || []).find(([re]) => re.test(v[p.k]));
        const n = r.getElementById('n-' + p.k), msg = hit ? hit[1] : '';
        if (n.textContent !== msg) n.textContent = msg;
      });
      r.getElementById('check').innerHTML = PARTS.map(p => `<li class="${v[p.k].trim() ? 'ok' : ''}">${SC.ICON.check}<span>${p.name}${v[p.k].trim() ? '' : ' (not filled in yet)'}</span></li>`).join('');
    }

    toast(m) { this.root.getElementById('toast').textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast('Saving works once this is embedded on shiftcollab.com. Try Copy instead.');
      const v = this.v;
      SC.printSheet(SC.sheet('Asking for What You Need', `
${PARTS.map(p => `<p class="lbl">${p.l} · ${p.name}</p><div class="box"><span style="color:#5C6C6A">${SC.esc(p.stem)}</span> ${SC.esc(v[p.k].trim()) || '&nbsp;'}</div>`).join('')}
<h2>My script</h2>
<div class="box" style="font-size:12.5pt;line-height:1.6">${SC.nl(this.script(true)) || '&nbsp;'}</div>`, 'Based on the DEAR MAN skill from Dialectical Behaviour Therapy (Linehan)'));
    }
  }
  customElements.define('shift-dear-script', ShiftDearScript);
})();

})();
