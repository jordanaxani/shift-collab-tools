/* Shift Collab tools: shared helpers.
   Privacy by design: no network calls, no cookies, no localStorage, no <form>.
   Everything lives in memory inside a closed shadow root and is gone when the tab closes. */
window.ShiftTools = window.ShiftTools || (() => {
  const FONT_ID = 'sc-tools-fonts';
  function loadFonts() {
    if (document.getElementById(FONT_ID)) return;
    const l = document.createElement('link');
    l.id = FONT_ID; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Poppins:wght@300;500&display=swap';
    document.head.appendChild(l);
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = s => esc(s).replace(/\n/g, '<br>');
  const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const today = () => new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
  const fileDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  const PRINT_CSS = `
#sc-print-root{display:none}
@media print{
  @page{margin:14mm}
  html,body{background:#fff!important}
  body>*:not(#sc-print-root){display:none!important}
  #sc-print-root{display:block!important;font-family:Poppins,Arial,sans-serif;font-weight:300;color:#16434A;font-size:11pt;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  #sc-print-root .ph{background:#16434A;color:#E7E6E1;padding:18px 24px;border-radius:14px;margin-bottom:18px}
  #sc-print-root .ph h1{font-family:'Cormorant Garamond',Georgia,serif;font-weight:300;font-size:28pt;line-height:1.05;margin:0;color:#E7E6E1}
  #sc-print-root .ph p{margin:4px 0 0;font-size:9.5pt;color:#C3CDCB}
  #sc-print-root h2{font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;font-size:16pt;margin:16px 0 4px;color:#16434A;break-after:avoid}
  #sc-print-root .lbl{font-weight:500;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:#5C6C6A;margin:0 0 2px}
  #sc-print-root .box{border:1px solid rgba(23,67,75,.2);border-radius:10px;padding:10px 14px;margin:0 0 10px;break-inside:avoid;min-height:28px}
  #sc-print-root table{width:100%;border-collapse:collapse;margin:0 0 10px}
  #sc-print-root th,#sc-print-root td{text-align:left;padding:6px 10px;border-bottom:1px solid rgba(23,67,75,.15);font-size:10pt}
  #sc-print-root th{font-weight:500;font-size:8pt;letter-spacing:.1em;text-transform:uppercase;color:#5C6C6A}
  #sc-print-root td.n{text-align:right;white-space:nowrap}
  #sc-print-root .fig{text-align:center;margin:6px 0 10px}
  #sc-print-root .fig svg{width:72%;height:auto}
  #sc-print-root .q4{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  #sc-print-root .q4 .box{min-height:120px}
  #sc-print-root .q4 ul{margin:4px 0 0;padding-left:16px}
  #sc-print-root .pf{margin-top:18px;padding-top:10px;border-top:1px solid rgba(23,67,75,.2);font-size:8pt;color:#5C6C6A}
}`;

  function printSheet(html) {
    const id = 'sc-print-root';
    document.getElementById(id)?.remove();
    document.getElementById(id + '-css')?.remove();
    const st = document.createElement('style'); st.id = id + '-css'; st.textContent = PRINT_CSS;
    const root = document.createElement('div'); root.id = id; root.innerHTML = html;
    document.head.appendChild(st); document.body.appendChild(root);
    const clean = () => { root.remove(); st.remove(); window.removeEventListener('afterprint', clean); };
    window.addEventListener('afterprint', clean);
    try { window.print(); } catch (e) { clean(); }
  }

  function download(name, blob) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = u; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  const ICON = {
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    arrowR: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>'
  };

  const BASE_CSS = `
:host{all:initial;display:block;font-family:'Poppins',Arial,sans-serif;font-weight:300;font-size:16px;line-height:1.55;color:#16434A;
  --ivy:#16434A;--ivy9:#0D2B30;--ivyl:#2F5B63;--stone:#839794;--stone7:#6E817F;--stone8:#5C6C6A;--stonel:#C3CDCB;--stone2:#DAE0DF;
  --cloud:#E7E6E1;--cloudl:#F2F2F1;--cloud05:#F9F8F6;--peach:#EEA880;--peachl:#F5CEB7;--peach3:#FBE5D9;--sand:#B36E48;
  --line:rgba(23,67,75,.12);--line2:rgba(23,67,75,.24);
  --sh:0 2px 6px rgba(23,67,75,.06),0 1px 2px rgba(23,67,75,.04);--shm:0 8px 24px rgba(23,67,75,.08),0 2px 4px rgba(23,67,75,.04);
  --ease:cubic-bezier(.22,.61,.36,1)}
*{box-sizing:border-box;min-width:0}
.wrap{background:var(--cloud);border-radius:28px;padding:clamp(20px,4.5vw,52px);max-width:1080px;margin:0 auto}
.eyebrow{font-weight:500;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--stone8);margin:0 0 10px}
h2,h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:300;color:var(--ivy);margin:0;text-wrap:balance}
h2{font-size:clamp(34px,5vw,52px);line-height:1.06;letter-spacing:-.01em}
h3{font-size:clamp(24px,3vw,30px);line-height:1.15}
h2 em,h3 em{font-style:italic;color:var(--stone7)}
p{margin:0;max-width:62ch;text-wrap:pretty}
.lead{color:var(--stone8);font-size:17px;margin-top:12px}
.card{background:#fff;border-radius:20px;box-shadow:var(--sh);padding:clamp(18px,3vw,32px)}
.btn{font:500 15px/1 'Poppins',Arial,sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid var(--ivy);background:var(--ivy);color:var(--cloud);cursor:pointer;transition:background .14s var(--ease),transform .14s var(--ease)}
.btn:hover{background:var(--ivy9);border-color:var(--ivy9)}
.btn:active{transform:translateY(1px)}
.btn.ghost{background:transparent;color:var(--ivy);border-color:var(--line2)}
.btn.ghost:hover{background:var(--cloudl)}
.btn.quiet{background:transparent;border-color:transparent;color:var(--stone8);padding:0 12px}
.btn.quiet:hover{color:var(--ivy);background:transparent;text-decoration:underline;text-underline-offset:3px}
.btn svg,.ico svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.75;fill:none;stroke-linecap:round;stroke-linejoin:round;flex:none}
.btn:focus-visible,input:focus-visible,textarea:focus-visible,button:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--ivy);outline-offset:3px}
input[type=text],textarea{font:300 16px/1.5 'Poppins',Arial,sans-serif;color:var(--ivy);background:#fff;border:1px solid var(--line2);border-radius:12px;padding:12px 14px;width:100%}
textarea{min-height:120px;resize:vertical}
input::placeholder,textarea::placeholder{color:var(--stone);opacity:1}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:28px;background:transparent;cursor:pointer;margin:0}
input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:linear-gradient(to right,var(--ivy) var(--p,50%),var(--stone2) var(--p,50%))}
input[type=range]::-moz-range-track{height:6px;border-radius:999px;background:var(--stone2)}
input[type=range]::-moz-range-progress{height:6px;border-radius:999px;background:var(--ivy)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid var(--ivy);margin-top:-8px;box-shadow:var(--sh)}
input[type=range]::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#fff;border:2px solid var(--ivy)}
.actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.privacy{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:var(--stone8);margin-top:18px;max-width:none}
.privacy .ico{color:var(--ivy);margin-top:1px;flex:none;width:18px;height:18px;display:inline-flex}
.toast{font-size:13.5px;color:var(--ivy);min-height:20px;margin-top:8px}
.crisis{font-size:13px;color:var(--stone8);margin-top:6px;max-width:none}
.credit{font-size:12px;color:var(--stone);margin-top:6px;max-width:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
/* ---- Tools kit: shared components (keep every tool on these) ---- */
.head{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:clamp(16px,3vw,32px);align-items:start;margin-bottom:clamp(22px,3vw,34px)}
.mark{width:clamp(68px,9vw,108px);aspect-ratio:1;border-radius:48% 52% 62% 38% / 42% 58% 42% 58%;background:var(--peachl);color:var(--ivy);display:grid;place-items:center;flex:none}
.mark svg{width:56%;height:56%;display:block}
.label{font:500 12px/1.35 'Poppins',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--stone8);margin:0 0 8px}
.numeral{font:300 26px/1 'Cormorant Garamond',Georgia,serif;color:var(--ivy);white-space:nowrap;font-variant-numeric:lining-nums tabular-nums}
.numeral small{font:300 14px 'Cormorant Garamond',Georgia,serif;color:var(--stone)}
.tint{background:var(--cloud05);border-radius:14px;padding:12px 16px}
.dash{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:8px}
.dash li{position:relative;padding-left:22px;color:var(--stone8);font-size:15px}
.dash li::before{content:'';position:absolute;left:0;top:.72em;width:12px;height:1px;background:var(--peach)}
.chip{all:unset;box-sizing:border-box;cursor:pointer;min-height:40px;padding:8px 16px;border-radius:999px;border:1px solid var(--line2);background:#fff;font:300 15px/1.4 'Poppins',Arial,sans-serif;color:var(--ivy);display:inline-flex;align-items:center;gap:6px;transition:background .14s var(--ease)}
.chip:hover{background:var(--cloudl)}
.chip[aria-pressed=true],.chip[aria-checked=true],.chip[aria-pressed=true]:hover,.chip[aria-checked=true]:hover{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.chip svg{width:16px;height:16px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.chip:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.foot{margin-top:clamp(22px,3vw,34px)}
.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:var(--stone8)}
.legend i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:6px;vertical-align:-1px}
@media(max-width:520px){.head{grid-template-columns:minmax(0,1fr)}.mark{grid-row:1;width:60px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}`;

  const PRIVACY = `<p class="privacy"><span class="ico">${ICON.shield}</span><span>Private by design. What you type stays on your device. Shift Collab doesn't see it, save it, or send it anywhere, and it's cleared when you close this page. Save a copy if you'd like to keep it or share it with your therapist.</span></p>`;
  const CRISIS = `<p class="crisis">If you're in crisis or need immediate support, call or text 9-8-8 (Suicide Crisis Helpline), or call 911.</p>`;

  const head = (title, lead, mark) => `<header class="head"><div><p class="eyebrow">Tools by Shift Collab</p><h2>${title}</h2><p class="lead">${lead}</p></div>${mark ? `<div class="mark" aria-hidden="true">${mark}</div>` : ''}</header>`;
  const foot = (credit, before = '') => `<div class="foot">${before}${PRIVACY}${CRISIS}${credit ? `<p class="credit">${credit}</p>` : ''}</div>`;
  const toastEl = (preview = '') => `<p class="toast" id="toast" role="status" aria-live="polite">${inFrame && preview ? preview : ''}</p>`;
  const PREVIEW = 'Preview mode: saving and downloads switch on once this is embedded on shiftcollab.com.';
  function confirmReset(btn, label, fn) {
    if (btn.dataset.confirm) return fn();
    btn.dataset.confirm = '1'; btn.textContent = 'Clear everything?';
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.confirm; btn.textContent = label; } }, 3500);
  }
  // One print layout for every tool: Ivy header band, body, privacy + credit footer.
  const sheet = (title, body, credit) => `<div class="ph"><h1>${title}</h1><p>Tools by Shift Collab · ${today()}</p></div>${body}<p class="pf">Made privately on your device with Tools by Shift Collab. Shift Collab did not receive or store anything on this page.${credit ? ' ' + credit + '.' : ''} shiftcollab.com</p>`;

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

  function screener(cfg) {
    if (customElements.get(cfg.tag)) return;
    const blankS = () => ({ a: {}, skip: {} });
    class Screener extends HTMLElement {
      constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blankS(); }
      connectedCallback() { loadFonts(); this.render(); }
      get book() { return this.getAttribute('booking-url') || 'https://shift.janeapp.com'; }
      items() { return cfg.sections.flatMap(sec => this.s.skip[sec.key] ? [] : sec.items); }
      render() {
        const r = this.root, s = this.s; let n = 0;
        const item = it => { n++; const sc = cfg.scales[it.scale]; return `<li class="it${it.id in s.a ? ' done' : ''}" id="it-${it.id}"><p class="qt"><span class="num" aria-hidden="true">${n}</span><span id="q-${it.id}">${it.text}</span></p><div class="opts" role="radiogroup" aria-labelledby="q-${it.id}" style="--n:${sc.length}">${sc.map(([l, v]) => `<button type="button" class="op" role="radio" data-q="${it.id}" data-v="${v}" aria-checked="${s.a[it.id] === v}" tabindex="${(s.a[it.id] ?? sc[0][1]) === v ? 0 : -1}">${l}</button>`).join('')}</div>${it.alert ? `<div id="alert-${it.id}"></div>` : ''}</li>`; };
        r.innerHTML = `<style>${BASE_CSS}${SCREENER_CSS}${cfg.css || ''}</style>
<div class="wrap">
  ${head(cfg.title, cfg.lead, cfg.mark)}
  ${cfg.sections.map((sec, i) => `<div class="card${s.skip[sec.key] ? ' secoff' : ''}" data-sec="${sec.key}">
    ${sec.title ? `<p class="label">${sec.title}</p>` : ''}<p class="stem">${sec.stem || cfg.stem}</p>${sec.sub ? `<p class="lead" style="font-size:15px;margin:0 0 14px">${sec.sub}</p>` : ''}
    ${sec.skip ? `<label class="skip"><input type="checkbox" data-skip="${sec.key}" ${s.skip[sec.key] ? 'checked' : ''}>${sec.skip}</label>` : ''}
    ${i === 0 ? `<div class="prog" aria-hidden="true"><span class="bar"><i id="bar"></i></span><span id="pct"></span></div>` : ''}
    <ol class="items">${sec.items.map(item).join('')}</ol>
  </div>`).join('')}
  ${cfg.after ? `<div class="card"><p class="stem" id="q-${cfg.after.id}" style="font-size:clamp(18px,2.2vw,21px)">${cfg.after.text}</p><div class="opts" role="radiogroup" aria-labelledby="q-${cfg.after.id}" style="--n:${cfg.scales[cfg.after.scale].length};margin-top:12px">${cfg.scales[cfg.after.scale].map(([l, v], j) => `<button type="button" class="op" role="radio" data-q="${cfg.after.id}" data-v="${v}" aria-checked="${s.a[cfg.after.id] === v}" tabindex="${(s.a[cfg.after.id] ?? 0) === v ? 0 : -1}">${l}</button>`).join('')}</div></div>` : ''}
  <div class="res" id="res" aria-live="polite"></div>
  ${foot(cfg.credit, `<div class="actions"><button class="btn quiet" id="reset" type="button">Start over</button></div>${toastEl(PREVIEW)}`)}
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
        r.getElementById('reset').addEventListener('click', e => confirmReset(e.currentTarget, 'Start over', () => { this.s = blankS(); this.render(); }));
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
          <p class="note">${cfg.notDx || 'This is a screening tool, not a diagnosis. Only a qualified health professional can diagnose a mental health condition. Your score is a starting point for a conversation.'}</p>
          <div class="actions">
            <a class="btn" href="${esc(book)}" target="_blank" rel="noopener">Book a Meet &amp; Greet with a therapist</a>
            <button class="btn ghost" id="pdf" type="button">${ICON.download}Save my results as PDF</button>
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
        if (inFrame) { const t = this.root.getElementById('toast'); if (t) t.textContent = PREVIEW; }
        const s = this.s, its = this.items(), lab = (sc, v) => (cfg.scales[sc].find(o => o[1] === v) || ['·'])[0];
        const rows = out.rows.map(row => `<tr><td>${row.label || cfg.sheetTitle}</td><td class="n">${row.score} / ${row.max}</td><td>${row.band}</td></tr>`).join('');
        let n = 0;
        printSheet(sheet(cfg.sheetTitle, `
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
  }

  return { version: '__VERSION__', tags: {}, loadFonts, esc, nl, inFrame, today, fileDate, printSheet, download, copy, ICON, BASE_CSS, PRIVACY, CRISIS, head, foot, toastEl, PREVIEW, confirmReset, sheet, screener };
})();
