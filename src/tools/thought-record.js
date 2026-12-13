/* thought-record: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before thought-record.js'); return; }
  SC.tags['thought-record'] = 'shift-thought-record';
/* <shift-thought-record> Thought Record, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-thought-record')) return;

  const MARK = '__MARK__';
  const EMOTIONS = ['Anxious', 'Sad', 'Angry', 'Frustrated', 'Hurt', 'Ashamed', 'Guilty', 'Embarrassed', 'Overwhelmed', 'Lonely', 'Jealous', 'Hopeless'];
  const STYLES = [
    ['All-or-nothing thinking', 'Seeing things in black and white. "If I\'m not perfect, I\'m a total failure."'],
    ['Mental filter', 'Only noticing certain kinds of evidence. "One bad thing happened, so everything is bad."'],
    ['Jumping to conclusions', 'Mind reading or predicting the future. "I know exactly what they think of me."'],
    ['Catastrophising', 'Blowing things out of proportion. "Everything is falling apart."']
  ];
  const STEPS = [
    { k: 'situation', nav: 'Situation', t: 'What <em>happened?</em>', lead: 'Describe the situation or trigger. Stick to what a camera would have seen.', q: ['What happened?', 'Where and when?', 'Who were you with?'], ph: 'For example: Tuesday afternoon at my desk. My manager replied "Let\'s talk tomorrow" to the update I sent.' },
    { k: 'feelings', nav: 'Feelings', t: 'What did you <em>feel?</em>', lead: 'Pick the emotions you felt at the time and rate how intense each one was.' },
    { k: 'thoughts', nav: 'Thoughts', t: 'What went through your <em>mind?</em>', lead: 'Write down the thoughts, images or memories that showed up.', q: ['What disturbed you?', 'What did it mean about you or the situation?', 'What "button" is this pressing for you?', 'What\'s the worst that could happen?'], ph: 'For example: I messed up. I\'m about to get let go.' },
    { k: 'support', nav: 'For', t: 'What <em>supports</em> the thought?', lead: 'List the facts, not feelings, that suggest the thought is completely true.', q: ['What facts do I have that this thought is totally true?'], ph: 'For example: The project was a week late.' },
    { k: 'against', nav: 'Against', t: 'What <em>doesn\'t</em> fit?', lead: 'Stop and take a breath. Now look for facts that show the thought isn\'t totally true.', q: ['Is this an opinion rather than a fact?', 'What have others said about this?', 'What would someone else say about this situation?'], ph: 'For example: She told me last month my work was strong. She asks everyone to "talk tomorrow" when she\'s busy.' },
    { k: 'balanced', nav: 'Balanced', t: 'Is there another <em>way</em> to see it?', lead: 'Write a more realistic, balanced view that takes all the facts into account.', q: ['What\'s the bigger picture?', 'What advice would I give a friend?', 'Is my reaction in proportion to what happened?', 'Is this really as important as it seems?'], ph: 'For example: The delay was real, and so is my track record. A meeting could be about many things. I can ask what she\'d like to cover.' },
    { k: 'outcome', nav: 'Outcome', t: 'How do you feel <em>now?</em>', lead: 'Re-rate your emotions, then decide what you\'ll do next.', q: ['What could I do differently?', 'What would be most helpful for me or the situation?', 'What will the consequences be?'], ph: 'For example: Reply tonight to ask if there\'s anything I should prepare. Go for a walk before bed.' }
  ];

  const CSS = `
.nav{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:0 0 clamp(18px,3vw,26px);padding:0;list-style:none}
.nav button{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;padding:10px 2px 0;border-top:3px solid var(--stonel);font:500 12px/1.3 'Poppins',Arial,sans-serif;color:var(--stone8);text-align:left;min-height:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav button[aria-current=step]{border-top-color:var(--ivy);color:var(--ivy)}
.nav button.done{border-top-color:var(--stone7);color:var(--stone8)}
.nav button:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.nav .lbl{display:none}
@media(min-width:620px){.nav .lbl{display:inline}.nav .n{display:none}}
.stepcard{display:grid;gap:clamp(18px,3vw,32px);grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){.stepcard{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}}
.field label{display:block;font-weight:500;font-size:14px;margin:0 0 8px}
.field + .field{margin-top:18px}
textarea{min-height:150px}
.addrow{display:flex;gap:8px;margin-top:12px}
.addrow input{flex:1}
.addrow .btn{min-height:48px}
.rates{display:grid;gap:12px;margin-top:18px}
.rate .top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.rate b{font-weight:500}
.rate .was{font-size:13px;color:var(--stone8);margin-left:6px}
.empty{font-size:14px;color:var(--stone8);margin-top:14px}
.styles{display:grid;gap:8px;margin-top:6px}
.style{all:unset;box-sizing:border-box;cursor:pointer;display:block;border:1px solid var(--line2);border-radius:14px;padding:12px 14px;background:#fff}
.style b{display:block;font-weight:500;font-size:14.5px}
.style span{display:block;font-size:13.5px;color:var(--stone8)}
.style[aria-pressed=true]{border-color:var(--ivy);box-shadow:inset 0 0 0 1px var(--ivy);background:var(--cloud05)}
.style:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
details{margin-top:18px}
summary{cursor:pointer;font-weight:500;font-size:14px;min-height:32px}
.stepnav{display:flex;justify-content:space-between;gap:10px;margin-top:clamp(18px,3vw,26px);flex-wrap:wrap}
.sumgrid{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.sumgrid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.sumgrid .wide{grid-column:1/-1}}
.sec h4{display:flex;justify-content:space-between;gap:8px}
.sec h4 button{all:unset;cursor:pointer;font:300 13px 'Poppins',Arial,sans-serif;letter-spacing:0;text-transform:none;color:var(--stone8);text-decoration:underline;text-underline-offset:3px}
.sec h4 button:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.sec .txt{white-space:pre-wrap;overflow-wrap:anywhere}
.sec .none{color:var(--stone8)}
.bars{display:grid;gap:12px}
.bar .lab{display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px}
.bar .lab b{font-weight:500}
.bar .track{position:relative;height:10px;border-radius:999px;background:var(--stone2);margin-bottom:4px}
.bar .fill{position:absolute;inset:0 auto 0 0;border-radius:999px}
.bar .before{background:var(--stonel)}
.bar .after{background:var(--ivy)}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tag{font-size:13px;padding:4px 12px;border-radius:999px;background:var(--peach3);color:var(--ivy)}
`;

  const blank = () => ({ situation: '', emotions: [], body: '', thoughts: '', styles: [], support: '', against: '', balanced: '', action: '' });

  class ShiftThoughtRecord extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.step = 0; this.d = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    filled(i) {
      const d = this.d, k = STEPS[i].k;
      if (k === 'feelings') return d.emotions.length > 0 || d.body.trim();
      if (k === 'thoughts') return d.thoughts.trim() || d.styles.length;
      if (k === 'outcome') return d.action.trim() || d.emotions.some(e => e.after !== e.before);
      return !!d[k].trim();
    }

    render(focus = true) {
      const r = this.root, n = STEPS.length, onSum = this.step === n;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Thought <em>record</em>', 'When a strong feeling shows up, walk through it one step at a time. You\'ll notice the thought behind it, check it against the facts, and land on a more balanced view.', MARK)}
  <ol class="nav" aria-label="Steps">${STEPS.map((s, i) => `<li><button type="button" data-go="${i}" class="${i !== this.step && this.filled(i) ? 'done' : ''}" ${i === this.step ? 'aria-current="step"' : ''}><span class="n">${i + 1}</span><span class="lbl">${i + 1}. ${s.nav}</span></button></li>`).join('')}</ol>
  <div id="stage" tabindex="-1" style="outline:none">${onSum ? this.summaryHTML() : this.stepHTML()}</div>
  ${SC.foot('Adapted from the Thought Record by Carol Vivyan (2010), based on Padesky (1995).', onSum ? `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="txt" type="button">Download as text</button>
      <button class="btn ghost" id="copy" type="button">Copy</button>
      <button class="btn quiet" id="reset" type="button">Start a new record</button>
    </div>${SC.toastEl(SC.PREVIEW + ' Copy works here.')}` : SC.toastEl())}
</div>`;
      this.bind();
      if (focus && this._moved) r.getElementById('stage').focus({ preventScroll: true });
    }

    stepHTML() {
      const s = STEPS[this.step], d = this.d, i = this.step, last = i === STEPS.length - 1;
      const qs = s.q ? `<ul class="dash">${s.q.map(q => `<li>${q}</li>`).join('')}</ul>` : '';
      let field = '';
      if (s.k === 'feelings') {
        const custom = d.emotions.filter(e => !EMOTIONS.includes(e.name));
        field = `<div class="field"><label id="emo-l">Emotions you felt</label>
          <div class="chips" role="group" aria-labelledby="emo-l">${[...EMOTIONS, ...custom.map(e => e.name)].map(name => { const on = d.emotions.some(e => e.name === name); return `<button type="button" class="chip" data-emo="${SC.esc(name)}" aria-pressed="${on}">${on ? SC.ICON.check : ''}${SC.esc(name)}</button>`; }).join('')}</div>
          <div class="addrow"><input type="text" id="newemo" maxlength="30" placeholder="Another emotion" autocomplete="off" aria-label="Add another emotion"><button class="btn ghost" id="addemo" type="button">${SC.ICON.plus}Add</button></div>
          ${d.emotions.length ? `<div class="rates">${d.emotions.map((e, j) => this.rateHTML(e, j, 'before')).join('')}</div>` : `<p class="empty tint">Choose one or more emotions to rate them from 0 to 100%.</p>`}
        </div>
        <div class="field"><label for="f-body">What did you notice in your body? Where did you feel it?</label>
          <textarea id="f-body" data-k="body" autocomplete="off" style="min-height:96px" placeholder="For example: Tight chest, hot face, couldn't sit still.">${SC.esc(d.body)}</textarea></div>`;
      } else if (s.k === 'outcome') {
        field = `<div class="field"><label>Re-rate each emotion</label>
          ${d.emotions.length ? `<div class="rates" style="margin-top:0">${d.emotions.map((e, j) => this.rateHTML(e, j, 'after')).join('')}</div>` : `<p class="empty tint" style="margin-top:0">You didn't pick any emotions in step 2. <button class="btn quiet" type="button" data-go="1" style="min-height:32px;padding:0 4px">Add them now</button></p>`}</div>
        <div class="field"><label for="f-action">What will you do? Do what works.</label>
          <textarea id="f-action" data-k="action" autocomplete="off" placeholder="${SC.esc(s.ph)}">${SC.esc(d.action)}</textarea></div>`;
      } else {
        field = `<div class="field"><label for="f-${s.k}">Your answer</label>
          <textarea id="f-${s.k}" data-k="${s.k}" autocomplete="off" placeholder="${SC.esc(s.ph)}">${SC.esc(d[s.k])}</textarea></div>`;
        if (s.k === 'thoughts') field += `<details ${d.styles.length ? 'open' : ''}><summary>Spot a thinking style (optional)</summary>
          <div class="styles" role="group" aria-label="Unhelpful thinking styles">${STYLES.map(([n, desc]) => `<button type="button" class="style" data-style="${SC.esc(n)}" aria-pressed="${d.styles.includes(n)}"><b>${n}</b><span>${SC.esc(desc)}</span></button>`).join('')}</div></details>`;
      }
      return `<div class="card stepcard">
        <div><p class="label">Step ${i + 1} of ${STEPS.length}</p><h3>${s.t}</h3><p class="lead" style="font-size:16px">${s.lead}</p>${qs}</div>
        <div>${field}</div>
      </div>
      <div class="stepnav">
        ${i > 0 ? `<button class="btn ghost" type="button" data-go="${i - 1}">${SC.ICON.arrowL}Back</button>` : '<span></span>'}
        <button class="btn" type="button" data-go="${i + 1}">${last ? 'See my record' : 'Next'}${SC.ICON.arrowR}</button>
      </div>`;
    }

    rateHTML(e, j, which) {
      const v = e[which];
      return `<div class="rate tint"><div class="top"><b id="rl-${which}-${j}">${SC.esc(e.name)}</b><span><span class="numeral" id="rv-${which}-${j}">${v}%</span>${which === 'after' ? `<span class="was">was ${e.before}%</span>` : ''}</span></div>
        <input type="range" min="0" max="100" step="5" value="${v}" data-rate="${j}" data-which="${which}" style="--p:${v}%" aria-labelledby="rl-${which}-${j}" aria-valuetext="${v} percent"></div>`;
    }

    summaryHTML() {
      const d = this.d;
      const sec = (title, go, inner, wide) => `<div class="card sec${wide ? ' wide' : ''}"><h4 class="label">${title}<button type="button" data-go="${go}">Edit</button></h4>${inner}</div>`;
      const txt = v => v.trim() ? `<p class="txt">${SC.esc(v)}</p>` : '<p class="none">Not filled in</p>';
      const bars = d.emotions.length ? `<div class="legend" style="margin-bottom:10px"><span><i style="background:#C3CDCB"></i>Before</span><span><i style="background:#16434A"></i>After</span></div><div class="bars">${d.emotions.map(e => `
        <div class="bar"><div class="lab"><b>${SC.esc(e.name)}</b><span>${e.before}% → ${e.after}%</span></div>
          <div class="track"><div class="fill before" style="width:${e.before}%"></div></div>
          <div class="track"><div class="fill after" style="width:${e.after}%"></div></div></div>`).join('')}</div>` : '<p class="none">No emotions rated</p>';
      return `<div class="card" style="margin-bottom:14px"><p class="label">Your thought record · ${SC.today()}</p><h3>Your record is <em>ready.</em></h3><p class="lead" style="font-size:16px">Here's everything in one place. Save a copy to look back on, or bring it to your next session.</p></div>
      <div class="sumgrid">
        ${sec('Situation', 0, txt(d.situation), true)}
        ${sec('Emotions, before and after', 1, bars)}
        ${sec('Body sensations', 1, txt(d.body))}
        ${sec('Unhelpful thoughts', 2, txt(d.thoughts) + (d.styles.length ? `<div class="tags">${d.styles.map(s => `<span class="tag">${SC.esc(s)}</span>`).join('')}</div>` : ''), true)}
        ${sec('Facts that support it', 3, txt(d.support))}
        ${sec('Facts against it', 4, txt(d.against))}
        ${sec('A more balanced view', 5, txt(d.balanced), true)}
        ${sec('What I\'ll do', 6, txt(d.action), true)}
      </div>`;
    }

    go(i) {
      this.step = Math.max(0, Math.min(STEPS.length, i));
      this._moved = true;
      this.render();
      const top = this.getBoundingClientRect().top;
      if (top < 0) this.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }

    toggleEmotion(name) {
      const d = this.d, k = d.emotions.findIndex(e => e.name === name);
      if (k >= 0) d.emotions.splice(k, 1); else d.emotions.push({ name, before: 50, after: 50 });
      this.render(false);
      this.root.querySelector(`[data-emo="${CSS_ESC(name)}"]`)?.focus();
    }

    bind() {
      const r = this.root, d = this.d;
      r.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => this.go(+b.dataset.go)));
      r.querySelectorAll('textarea[data-k]').forEach(t => t.addEventListener('input', () => { d[t.dataset.k] = t.value; }));
      r.querySelectorAll('[data-emo]').forEach(b => b.addEventListener('click', () => this.toggleEmotion(b.dataset.emo)));
      const add = () => {
        const inp = r.getElementById('newemo'), v = inp.value.trim().replace(/\s+/g, ' ');
        if (!v) return inp.focus();
        const name = v.charAt(0).toUpperCase() + v.slice(1);
        if (!d.emotions.some(e => e.name.toLowerCase() === name.toLowerCase())) d.emotions.push({ name, before: 50, after: 50 });
        this.render(false); r.getElementById('newemo').focus();
      };
      r.getElementById('addemo')?.addEventListener('click', add);
      r.getElementById('newemo')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      r.querySelectorAll('[data-rate]').forEach(s => s.addEventListener('input', () => {
        const e = d.emotions[+s.dataset.rate], w = s.dataset.which, v = +s.value;
        e[w] = v; if (w === 'before') e.after = v;
        s.style.setProperty('--p', v + '%'); s.setAttribute('aria-valuetext', v + ' percent');
        r.getElementById(`rv-${w}-${s.dataset.rate}`).textContent = v + '%';
      }));
      r.querySelectorAll('[data-style]').forEach(b => b.addEventListener('click', () => {
        const n = b.dataset.style, k = d.styles.indexOf(n);
        if (k >= 0) d.styles.splice(k, 1); else d.styles.push(n);
        b.setAttribute('aria-pressed', k < 0);
      }));
      r.getElementById('pdf')?.addEventListener('click', () => this.savePDF());
      r.getElementById('txt')?.addEventListener('click', () => {
        SC.download(`thought-record-${SC.fileDate()}.txt`, new Blob([this.plain()], { type: 'text/plain;charset=utf-8' }));
        this.toast(SC.inFrame ? 'Downloads work once this is embedded on shiftcollab.com. Try Copy instead.' : 'Saved to your downloads.');
      });
      r.getElementById('copy')?.addEventListener('click', async () => this.toast(await SC.copy(this.plain()) ? 'Copied. Paste it anywhere you like.' : 'Your browser blocked copying. Try Save as PDF instead.'));
      r.getElementById('reset')?.addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start a new record', () => { this.d = blank(); this.go(0); }));
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    plain() {
      const d = this.d, v = s => s.trim() || '(not filled in)';
      return [`THOUGHT RECORD · ${SC.today()}`, 'Tools by Shift Collab', '',
        'SITUATION', v(d.situation), '',
        'EMOTIONS (before → after)', ...(d.emotions.length ? d.emotions.map(e => `- ${e.name}: ${e.before}% → ${e.after}%`) : ['(none rated)']), '',
        'BODY SENSATIONS', v(d.body), '',
        'UNHELPFUL THOUGHTS', v(d.thoughts), ...(d.styles.length ? ['Thinking styles: ' + d.styles.join(', ')] : []), '',
        'FACTS THAT SUPPORT THE THOUGHT', v(d.support), '',
        'FACTS AGAINST THE THOUGHT', v(d.against), '',
        'A MORE BALANCED VIEW', v(d.balanced), '',
        'WHAT I\'LL DO', v(d.action), '',
        'Made privately on your device. Shift Collab did not receive or store any of this.',
        'Adapted from the Thought Record by Carol Vivyan (2010), based on Padesky (1995).'].join('\n');
    }

    savePDF() {
      const d = this.d, box = (l, v) => `<p class="lbl">${l}</p><div class="box">${SC.nl(v) || '&nbsp;'}</div>`;
      if (SC.inFrame) this.toast('Saving works once this is embedded on shiftcollab.com. Try Copy instead.');
      SC.printSheet(SC.sheet('Thought Record', `
${box('Situation or trigger', d.situation)}
<p class="lbl">Emotions</p>
<table><thead><tr><th>Emotion</th><th class="n">Before</th><th class="n">After</th></tr></thead><tbody>${d.emotions.length ? d.emotions.map(e => `<tr><td>${SC.esc(e.name)}</td><td class="n">${e.before}%</td><td class="n">${e.after}%</td></tr>`).join('') : '<tr><td colspan="3">None rated</td></tr>'}</tbody></table>
${box('Body sensations', d.body)}
${box('Unhelpful thoughts or images' + (d.styles.length ? ' · ' + SC.esc(d.styles.join(', ')) : ''), d.thoughts)}
${box('Facts that support the thought', d.support)}
${box('Facts that provide evidence against the thought', d.against)}
${box('Alternative, more realistic and balanced view', d.balanced)}
${box('What I\'ll do', d.action)}`, 'Adapted from the Thought Record by Carol Vivyan (2010), based on Padesky (1995)'));
    }
  }
  const CSS_ESC = s => (window.CSS && window.CSS.escape ? window.CSS.escape(s) : s.replace(/"/g, '\\"'));
  customElements.define('shift-thought-record', ShiftThoughtRecord);
})();

})();
