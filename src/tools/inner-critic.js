/* inner-critic: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before inner-critic.js'); return; }
  SC.tags['inner-critic'] = 'shift-inner-critic';
/* <shift-inner-critic> Navigating Your Inner Critic, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-inner-critic')) return;
  const MARK = '__MARK__';
  const FEEL = ['Anxious', 'Ashamed', 'Small', 'Frustrated', 'Sad', 'Frozen', 'Defensive', 'Drained'];
  const WHO = ['A parent', 'A teacher', 'A boss', 'A coach', 'A sibling', 'Culture or media', 'Not sure'];
  const FEAR = ['Failure', 'Rejection', 'Embarrassment', 'Not being enough', 'Being found out', 'Letting people down'];
  const TRUE = [['yes', 'Yes'], ['unsure', 'Not sure'], ['no', 'No']];
  const GROUND = ["I don't have to be perfect to be worthy.", 'Picture a stop sign.', 'Hand on heart, one slow breath.'];
  const blank = () => ({ sit: '', words: '', feel: [], body: '', who: [], whoOther: '', fear: [], fearOther: '', tru: '', evFor: '', evAgainst: '', friend: '', reframe: '', proud: '', quality: '', support: '', ground: '' });

  const CSS = `
.chip[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.f + .f{margin-top:16px}
.two .f + .f,.three .f + .f{margin-top:0}
.f > label,.f > .lab{display:block;font-weight:500;font-size:14.5px;margin:0 0 8px}
.f textarea{min-height:92px}
.f .chips + input{margin-top:10px}
.two{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.ev textarea{min-height:120px}
.ev .f:first-child textarea{background:var(--cloud05)}
.swap{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);align-items:stretch}
@media(min-width:760px){.swap{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}}
.said{background:var(--cloud05);border-radius:16px;padding:16px 18px}
.said .q{font:300 clamp(20px,2.4vw,24px)/1.35 'Cormorant Garamond',Georgia,serif;color:var(--stone8);text-decoration:line-through;text-decoration-color:var(--peach);text-decoration-thickness:2px;overflow-wrap:anywhere}
.said .q.none{text-decoration:none;font-style:italic;font-size:16px;font-family:'Poppins',Arial,sans-serif}
.arrow{display:grid;place-items:center;color:var(--peach)}
.arrow svg{width:26px;height:26px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
@media(max-width:759px){.arrow svg{transform:rotate(90deg)}}
.swap textarea{min-height:110px;border-color:var(--peach)}
.eg{font-size:14px;color:var(--stone8);margin:12px 0 0;max-width:none}
.eg i{color:var(--ivy)}
.three{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:880px){.three{grid-template-columns:repeat(3,minmax(0,1fr))}}
.three textarea{min-height:90px}
.pocket{margin-top:14px;background:var(--ivy);color:var(--cloud);border-radius:24px;padding:clamp(20px,3.4vw,36px);box-shadow:var(--shm)}
.pocket .label{color:var(--peachl)}
.pocket h3{color:var(--cloud);margin-bottom:18px}
.pocket h3 em{color:var(--peachl)}
.prow{display:grid;gap:4px 18px;grid-template-columns:minmax(0,1fr);padding:14px 0;border-top:1px solid rgba(231,230,225,.18)}
@media(min-width:640px){.prow{grid-template-columns:200px minmax(0,1fr)}}
.prow .k{font:500 12px/1.4 'Poppins',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--peachl)}
.prow .v{font:300 clamp(19px,2.3vw,23px)/1.4 'Cormorant Garamond',Georgia,serif;overflow-wrap:anywhere}
.prow .v.crit{text-decoration:line-through;text-decoration-color:var(--peach);opacity:.75}
.prow .v.gap{font:italic 300 15px/1.5 'Poppins',Arial,sans-serif;opacity:.6;text-decoration:none}
.pocket .actions{margin-top:18px}
.pocket .btn.ghost{background:transparent;border-color:var(--cloud);color:var(--cloud)}
.pocket .btn.ghost:hover{background:rgba(231,230,225,.12)}
`;

  class ShiftInnerCritic extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    multi(key, opts, label) {
      return `<div class="chips" role="group" aria-label="${label}">${opts.map(o => `<button type="button" class="chip" data-m="${key}" data-v="${SC.esc(o)}" aria-pressed="${this.s[key].includes(o)}">${o}</button>`).join('')}</div>`;
    }
    ta(key, label, ph, extra = '') { return `<div class="f"${extra}><label for="${key}">${label}</label><textarea id="${key}" data-t="${key}" autocomplete="off"${ph ? ` placeholder="${ph}"` : ''}>${SC.esc(this.s[key])}</textarea></div>`; }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Navigating your inner <em>critic</em>', "Everyone has an inner critic. This walks you through one recent moment: notice what it said, where the voice comes from, whether it's true, and what a kinder voice would say instead. You'll finish with a pocket card to use next time it shows up.", MARK)}
  <div class="card">
    <p class="label">1 · Spot the critic</p><h3>Think of a recent <em>moment</em></h3>
    <p class="sub">Pick one time your inner critic spoke up. Small moments work well.</p>
    ${this.ta('sit', 'What situation were you in?', 'e.g. Presenting at a team meeting')}
    <div class="f"><label for="words">What exact words did it use?</label><input type="text" id="words" data-t="words" maxlength="140" autocomplete="off" placeholder="e.g. You have no idea what you're doing." value="${SC.esc(s.words)}"></div>
    <div class="f"><span class="lab" id="lab-feel">How did it make you feel?</span>${this.multi('feel', FEEL, 'How it made you feel')}</div>
    ${this.ta('body', 'Where did you notice it in your body?', 'e.g. Tight chest, hot face, stomach dropped')}
  </div>
  <div class="card">
    <p class="label">2 · Identify the voice</p><h3>Whose voice does it <em>borrow?</em></h3>
    <p class="sub">Our inner critic often picks up voices from past experiences.</p>
    <div class="f"><span class="lab">Does it remind you of anyone?</span>${this.multi('who', WHO, 'Who the voice reminds you of')}<input type="text" data-t="whoOther" aria-label="Someone else" maxlength="60" autocomplete="off" placeholder="Someone else, or more detail" value="${SC.esc(s.whoOther)}"></div>
    <div class="f"><span class="lab">What's the fear underneath?</span>${this.multi('fear', FEAR, 'The fear underneath')}<input type="text" data-t="fearOther" aria-label="Another fear" maxlength="60" autocomplete="off" placeholder="Something else" value="${SC.esc(s.fearOther)}"></div>
  </div>
  <div class="card">
    <p class="label">3 · Challenge the critic</p><h3>Is it <em>100% true?</em></h3>
    <div class="chips" role="radiogroup" aria-label="Is the thought 100% true?" style="margin:6px 0 18px">${TRUE.map(([k, n]) => `<button type="button" class="chip" role="radio" data-tru="${k}" aria-checked="${s.tru === k}">${n}</button>`).join('')}</div>
    <div class="two ev">
      ${this.ta('evFor', 'Evidence that supports it', '')}
      ${this.ta('evAgainst', 'Evidence that goes against it', '')}
    </div>
    ${this.ta('friend', 'If a friend came to you with this thought, what would you tell them?', '', ' style="margin-top:16px"')}
  </div>
  <div class="card">
    <p class="label">4 · Reframe with a kinder voice</p><h3>What would a supportive coach <em>say?</em></h3>
    <p class="sub">Rewrite the critic's words in a way that's compassionate and still realistic.</p>
    <div class="swap">
      <div class="said"><p class="label">Your critic said</p><p class="q" id="saidq"></p></div>
      <div class="arrow" aria-hidden="true">${SC.ICON.arrow || '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'}</div>
      <div class="f" style="margin:0"><label for="reframe" class="label" style="font-weight:500">Your coach says</label><textarea id="reframe" data-t="reframe" autocomplete="off" placeholder="This is hard, but I can take it one step at a time."></textarea></div>
    </div>
    <p class="eg">Example: <i>"You're going to fail"</i> becomes <i>"This is hard, but I can take it one step at a time."</i></p>
  </div>
  <div class="card">
    <p class="label">5 · Anchor in self-compassion</p><h3>Remind yourself of what's <em>also true</em></h3>
    <div class="three">
      ${this.ta('proud', "One thing I'm proud of about myself", '')}
      ${this.ta('quality', 'One quality I value in myself', '')}
      ${this.ta('support', 'One way I can support myself today', '')}
    </div>
  </div>
  <div class="card">
    <p class="label">6 · Create a grounding tool</p><h3>Pick a phrase or image for <em>next time</em></h3>
    <p class="sub">Choose one of these or write your own.</p>
    <div class="chips" id="gchips" role="group" aria-label="Grounding examples">${GROUND.map(g => `<button type="button" class="chip" data-g="${SC.esc(g)}" aria-pressed="${s.ground === g}">${g}</button>`).join('')}</div>
    <div class="f" style="margin-top:14px"><label for="ground">My grounding tool</label><input type="text" id="ground" data-t="ground" maxlength="120" autocomplete="off" placeholder="A phrase, an image, or a small action" value="${SC.esc(s.ground)}"></div>
  </div>
  <div class="pocket">
    <p class="label">Your pocket card</p><h3>For next time it <em>shows up</em></h3>
    <div id="card"></div>
    <div class="actions">
      <button class="btn ghost" id="copy" type="button">Copy pocket card</button>
    </div>
  </div>
  ${SC.foot('Adapted from the Shift Collab Navigating Your Inner Critic worksheet.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW + ' Copy works here.')}`)}
</div>`;
      r.getElementById('reframe').value = s.reframe;
      this.bind(); this.update();
    }

    plainCard() {
      const s = this.s;
      return [`When my critic says: ${s.words.trim() || '...'}`, `My coach says: ${s.reframe.trim() || '...'}`, `My grounding tool: ${s.ground.trim() || '...'}`].join('\n');
    }

    bind() {
      const r = this.root, s = this.s;
      r.querySelectorAll('[data-t]').forEach(t => t.addEventListener('input', () => {
        s[t.dataset.t] = t.value;
        if (t.dataset.t === 'ground') r.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === s.ground));
        if (['words', 'reframe', 'ground'].includes(t.dataset.t)) this.update();
      }));
      r.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        const arr = s[b.dataset.m], v = b.dataset.v, i = arr.indexOf(v);
        if (i >= 0) arr.splice(i, 1); else arr.push(v);
        b.setAttribute('aria-pressed', i < 0);
      }));
      r.querySelectorAll('[data-tru]').forEach(b => b.addEventListener('click', () => {
        s.tru = s.tru === b.dataset.tru ? '' : b.dataset.tru;
        r.querySelectorAll('[data-tru]').forEach(x => x.setAttribute('aria-checked', x.dataset.tru === s.tru));
      }));
      r.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
        s.ground = s.ground === b.dataset.g ? '' : b.dataset.g;
        r.getElementById('ground').value = s.ground;
        r.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x.dataset.g === s.ground));
        this.update();
      }));
      r.getElementById('copy').addEventListener('click', async () => {
        if (!s.words.trim() && !s.reframe.trim()) return this.toast("Fill in your critic's words and your reframe first.");
        this.toast(await SC.copy(this.plainCard()) ? 'Copied. Paste it into your phone notes so it’s there when you need it.' : 'Your browser blocked copying. Try Save as PDF instead.');
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    update() {
      const r = this.root, s = this.s, w = s.words.trim();
      const q = r.getElementById('saidq');
      q.textContent = w ? `“${w}”` : "Add the critic's words in step 1.";
      q.classList.toggle('none', !w);
      const row = (k, v, cls, gap) => `<div class="prow"><div class="k">${k}</div><div class="v ${v ? cls : 'gap'}">${v ? SC.esc(v) : gap}</div></div>`;
      r.getElementById('card').innerHTML = row('When my critic says', w ? `“${w}”` : '', 'crit', 'Step 1') + row('My coach says', s.reframe.trim(), '', 'Step 4') + row('My grounding tool', s.ground.trim(), '', 'Step 6');
    }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s, list = (a, o) => SC.esc([...a, o.trim()].filter(Boolean).join(', ')) || '&nbsp;';
      const tru = TRUE.find(t => t[0] === s.tru);
      const b = (l, v, h) => `<p class="lbl">${l}</p><div class="box"${h ? ` style="min-height:${h}px"` : ''}>${SC.nl(v) || '&nbsp;'}</div>`;
      SC.printSheet(SC.sheet('Navigating Your Inner Critic', `
<div class="box" style="background:#16434A;color:#E7E6E1;border:0;padding:14px 18px">
<p style="margin:0 0 2px;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:#F5CEB7">When my critic says</p><p style="margin:0 0 10px;text-decoration:line-through;opacity:.8">${SC.esc(s.words.trim()) || '&nbsp;'}</p>
<p style="margin:0 0 2px;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:#F5CEB7">My coach says</p><p style="margin:0 0 10px;font-size:13pt">${SC.nl(s.reframe) || '&nbsp;'}</p>
<p style="margin:0 0 2px;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:#F5CEB7">My grounding tool</p><p style="margin:0">${SC.esc(s.ground.trim()) || '&nbsp;'}</p></div>
${b('The situation', s.sit)}
<table><tbody>
<tr><td style="width:34%"><b style="font-weight:500">How it made me feel</b></td><td>${list(s.feel, '')}</td></tr>
<tr><td><b style="font-weight:500">In my body</b></td><td>${SC.nl(s.body) || '&nbsp;'}</td></tr>
<tr><td><b style="font-weight:500">The voice reminds me of</b></td><td>${list(s.who, s.whoOther)}</td></tr>
<tr><td><b style="font-weight:500">The fear underneath</b></td><td>${list(s.fear, s.fearOther)}</td></tr>
<tr><td><b style="font-weight:500">Is it 100% true?</b></td><td>${tru ? tru[1] : '&nbsp;'}</td></tr>
</tbody></table>
<table><thead><tr><th style="width:50%">Evidence for</th><th>Evidence against</th></tr></thead><tbody><tr style="vertical-align:top"><td>${SC.nl(s.evFor) || '&nbsp;'}</td><td>${SC.nl(s.evAgainst) || '&nbsp;'}</td></tr></tbody></table>
${b('What I would tell a friend', s.friend)}
<table><tbody>
<tr><td style="width:34%"><b style="font-weight:500">One thing I'm proud of</b></td><td>${SC.nl(s.proud) || '&nbsp;'}</td></tr>
<tr><td><b style="font-weight:500">A quality I value in myself</b></td><td>${SC.nl(s.quality) || '&nbsp;'}</td></tr>
<tr><td><b style="font-weight:500">How I can support myself today</b></td><td>${SC.nl(s.support) || '&nbsp;'}</td></tr>
</tbody></table>`, 'Adapted from the Shift Collab Navigating Your Inner Critic worksheet'));
    }
  }
  customElements.define('shift-inner-critic', ShiftInnerCritic);
})();

})();
