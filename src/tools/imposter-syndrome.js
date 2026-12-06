/* imposter-syndrome: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before imposter-syndrome.js'); return; }
  SC.tags['imposter-syndrome'] = 'shift-imposter';
/* <shift-imposter> Breaking Imposter Syndrome, Tools by Shift Collab */
(() => {
  if (customElements.get('shift-imposter')) return;
  const MARK = '__MARK__';
  const TOOL = 'shift-imposter-syndrome';
  const TRAPS = [['allnothing', 'All or nothing'], ['filter', 'Mental filter'], ['conclusions', 'Jumping to conclusions'], ['catastrophe', 'Catastrophising']];
  const KINDS = [['win', 'Win'], ['feedback', 'Kind feedback'], ['effort', 'Real effort'], ['learned', 'Something I learned']];
  const MAXM = 12, MAXP = 40;
  const STARTER = 'Can I be honest about something? Sometimes I feel like I’m faking it at work, like someone will figure out I don’t belong. Do you ever feel that way?';
  const id = () => Math.random().toString(36).slice(2, 8);
  const blank = () => ({ moments: [], proof: [], kind: 'win', who: '', line: STARTER, win: '', did: '', took: '', result: '' });

  const CSS = `
.chip[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.card + .card{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.lab{display:block;font-weight:500;font-size:14px;margin:0 0 8px}
.f + .f{margin-top:14px}
.two{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:760px){.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.three{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:880px){.three{grid-template-columns:repeat(3,minmax(0,1fr))}}
.three textarea,.two textarea{min-height:80px}
@media(min-width:880px){.three .lab{min-height:2.9em}}
.form{background:var(--cloud05);border-radius:18px;padding:16px;display:grid;gap:12px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.row input{flex:1 1 240px;min-width:0}
.list{display:grid;gap:8px;margin-top:14px}
.li{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;border:1px solid var(--line)}
.li .b{flex:1;min-width:0;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
.li .b small{display:block;color:var(--stone8);font-size:13px}
.li .b q{display:block;font:400 19px/1.35 'Cormorant Garamond',Georgia,serif;margin:2px 0}
.li .k{flex:none;padding:3px 10px;border-radius:999px;background:var(--peachl);font:500 12px/1.4 'Poppins',Arial,sans-serif;margin-top:2px}
.rm{all:unset;cursor:pointer;flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--stone8)}
.rm:hover{background:var(--cloudl);color:var(--ivy)}
.rm:focus-visible{outline:2px solid var(--ivy)}
.rm svg{width:13px;height:13px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none;margin:14px 0 0}
.count{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.count span{padding:6px 12px;border-radius:999px;background:var(--ivy);color:var(--cloud);font-size:13.5px}
.count span b{font-weight:500;color:var(--peachl);margin-right:4px}
.bubble{background:var(--ivy);color:var(--cloud);border-radius:22px 22px 22px 6px;padding:18px 20px;font-size:16.5px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
.bubble .gap{opacity:.6;font-style:italic}
.btnrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.lognote{font-size:13.5px;color:var(--stone8);margin:10px 0 0;max-width:none}
`;

  class ShiftImposter extends HTMLElement {
    constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
    connectedCallback() { SC.loadFonts(); this.render(); }

    render() {
      const r = this.root, s = this.s;
      r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head('Breaking imposter <em>syndrome</em>', 'Imposter syndrome is the nagging feeling that you are not as capable as people think, and that you will be found out. Four habits help break it: collect the thoughts, record the proof, normalize it with others, and explain your wins. Build your file here and come back to it over time.', MARK)}
  <div class="card">
    <p class="label">1 · Collect thoughts</p><h3>Catch the imposter <em>moments</em></h3>
    <p class="sub">Each time the feeling shows up, note what was happening and what the voice said.</p>
    <div class="form">
      <div class="two">
        <div><label class="lab" for="mwhat">What was happening?</label><input type="text" id="mwhat" maxlength="140" autocomplete="off" placeholder="e.g. Asked to lead the client call"></div>
        <div><label class="lab" for="msaid">What did the imposter voice say?</label><input type="text" id="msaid" maxlength="140" autocomplete="off" placeholder="e.g. They’ll realize I don’t know enough."></div>
      </div>
      <div><span class="lab" id="mtl">Any thinking traps? (optional)</span><div class="chips" role="group" aria-labelledby="mtl">${TRAPS.map(([k, n]) => `<button type="button" class="chip" data-trap="${k}" aria-pressed="false">${n}</button>`).join('')}</div></div>
      <div><button class="btn" type="button" id="addm">Add this moment</button></div>
    </div>
    <div id="moments"></div>
  </div>
  <div class="card">
    <p class="label">2 · Record proof</p><h3>Evidence the voice <em>ignores</em></h3>
    <p class="sub">Work done well, kind words from others, and real effort all count. Small things count too.</p>
    <div class="form">
      <div class="chips" role="radiogroup" aria-label="Kind of proof">${KINDS.map(([k, n]) => `<button type="button" class="chip" role="radio" data-kind="${k}" aria-checked="${s.kind === k}">${n}</button>`).join('')}</div>
      <div class="row"><input type="text" id="ptext" maxlength="160" autocomplete="off" aria-label="Your proof" placeholder="e.g. Finished the quarterly report a day early"><button class="btn" type="button" id="addp">Add</button></div>
    </div>
    <div id="proof"></div>
  </div>
  <div class="card">
    <p class="label">3 · Normalize</p><h3>You’re not the only <em>one</em></h3>
    <p class="sub">When you feel brave, share it with a peer. Saying it out loud helps you, and usually helps them too.</p>
    <div class="two">
      <div>
        <div class="f"><label class="lab" for="who">Who could you tell?</label><input type="text" id="who" data-t="who" maxlength="60" autocomplete="off" placeholder="A peer or friend you trust" value="${SC.esc(s.who)}"></div>
        <div class="f"><label class="lab" for="line">What you could say</label><textarea id="line" data-t="line" maxlength="400" autocomplete="off" style="min-height:120px">${SC.esc(s.line)}</textarea></div>
      </div>
      <div><span class="lab">Preview</span><div class="bubble" id="nbubble"></div><div class="btnrow"><button class="btn ghost" type="button" id="copyn">Copy message</button></div></div>
    </div>
  </div>
  <div class="card">
    <p class="label">4 · Explain wins</p><h3>Spell out what it really <em>took</em></h3>
    <p class="sub">The imposter voice says it was luck. Describe the actual work, by you or each teammate, in plain facts.</p>
    <div class="f"><label class="lab" for="win">The win</label><input type="text" id="win" data-t="win" list="winlist" maxlength="140" autocomplete="off" placeholder="Pick one from your proof, or write it" value="${SC.esc(s.win)}"><datalist id="winlist"></datalist></div>
    <div class="three" style="margin-top:14px">
      <div class="f"><label class="lab" for="did">What did you, or each person, do?</label><textarea id="did" data-t="did" autocomplete="off">${SC.esc(s.did)}</textarea></div>
      <div class="f" style="margin:0"><label class="lab" for="took">What skills or knowledge did it take?</label><textarea id="took" data-t="took" autocomplete="off">${SC.esc(s.took)}</textarea></div>
      <div class="f" style="margin:0"><label class="lab" for="result">What was the result?</label><textarea id="result" data-t="result" autocomplete="off">${SC.esc(s.result)}</textarea></div>
    </div>
    <p class="lab" style="margin-top:16px">Your win, explained</p>
    <div class="bubble" id="wbubble" style="border-radius:22px"></div>
    <div class="btnrow"><button class="btn ghost" type="button" id="copyw">Copy</button></div>
  </div>
  ${SC.foot('Adapted from the Shift Collab Breaking Imposter Syndrome worksheet.', `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="savef" type="button">Save my file</button>
      <button class="btn ghost" id="openf" type="button">Open a saved file</button>
      <input type="file" id="file" accept=".json,application/json" class="sr" tabindex="-1" aria-hidden="true">
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>
    <p class="lognote">Building this over weeks? Save your file and open it here next time to keep adding proof. The file stays on your device.</p>
    ${SC.toastEl(SC.PREVIEW + ' Copy works here.')}`)}
</div>`;
      this.bind(); this.drawMoments(); this.drawProof(); this.update();
    }

    bind() {
      const r = this.root, s = this.s;
      const traps = new Set();
      r.querySelectorAll('[data-trap]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.trap; traps.has(k) ? traps.delete(k) : traps.add(k); b.setAttribute('aria-pressed', traps.has(k));
      }));
      const addM = () => {
        const what = r.getElementById('mwhat'), said = r.getElementById('msaid');
        if (!what.value.trim() && !said.value.trim()) { this.toast('Write what was happening, or what the voice said.'); what.focus(); return; }
        if (s.moments.length >= MAXM) { this.toast(`That's ${MAXM} moments. Save your file, or remove one to add more.`); return; }
        s.moments.unshift({ id: id(), when: SC.today(), what: what.value.trim(), said: said.value.trim(), traps: [...traps] });
        what.value = ''; said.value = ''; traps.clear(); r.querySelectorAll('[data-trap]').forEach(b => b.setAttribute('aria-pressed', 'false'));
        this.drawMoments(); what.focus();
      };
      r.getElementById('addm').addEventListener('click', addM);
      r.getElementById('msaid').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addM(); } });
      r.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => {
        s.kind = b.dataset.kind; r.querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-checked', x.dataset.kind === s.kind));
      }));
      const addP = () => {
        const t = r.getElementById('ptext');
        if (!t.value.trim()) { t.focus(); return; }
        if (s.proof.length >= MAXP) { this.toast(`That's ${MAXP} pieces of proof. Nice. Remove one to add more.`); return; }
        s.proof.unshift({ id: id(), kind: s.kind, text: t.value.trim(), when: SC.today() }); t.value = ''; this.drawProof(); t.focus();
      };
      r.getElementById('addp').addEventListener('click', addP);
      r.getElementById('ptext').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addP(); } });
      r.querySelectorAll('[data-t]').forEach(t => t.addEventListener('input', () => { s[t.dataset.t] = t.value; this.update(); }));
      r.getElementById('copyn').addEventListener('click', async () => this.toast(await SC.copy(this.nmsg(true)) ? 'Copied.' : 'Your browser blocked copying.'));
      r.getElementById('copyw').addEventListener('click', async () => {
        if (!s.win.trim()) return this.toast('Name the win first.');
        this.toast(await SC.copy(this.wmsg(true)) ? 'Copied. Paste it into a note, your review, or a thank-you to your team.' : 'Your browser blocked copying.');
      });
      r.getElementById('pdf').addEventListener('click', () => this.savePDF());
      r.getElementById('savef').addEventListener('click', () => {
        const { moments, proof, who, line, win, did, took, result } = s;
        SC.download(`imposter-file-${SC.fileDate()}.json`, new Blob([JSON.stringify({ tool: TOOL, v: 1, saved: new Date().toISOString(), moments, proof, who, line, win, did, took, result }, null, 2)], { type: 'application/json' }));
        this.toast(SC.inFrame ? 'Downloads work once this is embedded on shiftcollab.com.' : 'Saved to your downloads. Open it here next time to keep going.');
      });
      const file = r.getElementById('file');
      r.getElementById('openf').addEventListener('click', () => file.click());
      file.addEventListener('change', async () => {
        const f = file.files && file.files[0]; if (!f) return;
        try {
          const j = JSON.parse(await f.text());
          if (j.tool !== TOOL) throw 0;
          const str = (v, n) => String(v || '').slice(0, n);
          const trapKeys = TRAPS.map(t => t[0]), kindKeys = KINDS.map(k => k[0]);
          this.s = Object.assign(blank(), {
            moments: (Array.isArray(j.moments) ? j.moments : []).slice(0, MAXM).map(m => ({ id: id(), when: str(m.when, 40), what: str(m.what, 140), said: str(m.said, 140), traps: (Array.isArray(m.traps) ? m.traps : []).filter(t => trapKeys.includes(t)) })),
            proof: (Array.isArray(j.proof) ? j.proof : []).slice(0, MAXP).map(p => ({ id: id(), kind: kindKeys.includes(p.kind) ? p.kind : 'win', text: str(p.text, 160), when: str(p.when, 40) })).filter(p => p.text),
            who: str(j.who, 60), line: str(j.line, 400) || STARTER, win: str(j.win, 140), did: str(j.did, 2000), took: str(j.took, 2000), result: str(j.result, 2000)
          });
          this.render(); this.toast('File opened. Keep adding.');
        } catch (e) { this.toast("That file doesn't look like a saved imposter syndrome file."); }
        file.value = '';
      });
      r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
    }

    rmBtn(kind, x, label) { return `<button class="rm" type="button" data-rm${kind}="${x.id}" aria-label="Remove ${SC.esc(label)}"><svg viewBox="0 0 13 13"><path d="M2 2l9 9M11 2l-9 9"/></svg></button>`; }

    drawMoments() {
      const r = this.root, s = this.s, el = r.getElementById('moments');
      el.innerHTML = s.moments.length ? `<div class="list">${s.moments.map(m => `<div class="li"><div class="b"><small>${SC.esc(m.when)}${m.what ? ' · ' + SC.esc(m.what) : ''}</small>${m.said ? `<q>${SC.esc(m.said)}</q>` : ''}${m.traps.length ? `<small>${m.traps.map(t => TRAPS.find(x => x[0] === t)[1]).join(', ')}</small>` : ''}</div>${this.rmBtn('m', m, 'this moment')}</div>`).join('')}</div>` : '<p class="empty">Your moments show up here, newest first.</p>';
      el.querySelectorAll('[data-rmm]').forEach(b => b.addEventListener('click', () => { s.moments = s.moments.filter(m => m.id !== b.dataset.rmm); this.drawMoments(); }));
    }

    drawProof() {
      const r = this.root, s = this.s, el = r.getElementById('proof');
      const counts = KINDS.map(([k, n]) => [n, s.proof.filter(p => p.kind === k).length]).filter(c => c[1]);
      el.innerHTML = s.proof.length ? `<div class="count">${counts.map(([n, c]) => `<span><b>${c}</b>${n.toLowerCase()}</span>`).join('')}</div><div class="list">${s.proof.map(p => `<div class="li"><span class="k">${KINDS.find(k => k[0] === p.kind)[1]}</span><div class="b">${SC.esc(p.text)}<small>${SC.esc(p.when)}</small></div>${this.rmBtn('p', p, p.text)}</div>`).join('')}</div>` : '<p class="empty">Your proof shows up here. Aim for a few each week.</p>';
      el.querySelectorAll('[data-rmp]').forEach(b => b.addEventListener('click', () => { s.proof = s.proof.filter(p => p.id !== b.dataset.rmp); this.drawProof(); this.update(); }));
      r.getElementById('winlist').innerHTML = s.proof.filter(p => p.kind === 'win').map(p => `<option value="${SC.esc(p.text)}"></option>`).join('');
    }

    nmsg(plain) {
      const s = this.s, who = s.who.trim().split(/\s+/)[0], body = s.line.trim();
      const txt = (who ? `Hi ${who}, ` : '') + (body || '');
      return plain ? txt : (txt ? SC.esc(txt) : '<span class="gap">Write what you could say…</span>');
    }
    wmsg(plain) {
      const s = this.s, parts = [];
      const clean = t => t.trim().replace(/\s*\n+\s*/g, '; ').replace(/[.;\s]+$/, '');
      if (s.win.trim()) parts.push(`${clean(s.win)}.`);
      if (s.did.trim()) parts.push(`What it took: ${clean(s.did)}.`);
      if (s.took.trim()) parts.push(`Skills used: ${clean(s.took)}.`);
      if (s.result.trim()) parts.push(`The result: ${clean(s.result)}.`);
      if (plain) return parts.join(' ');
      return parts.length ? SC.esc(parts.join(' ')) : '<span class="gap">Fill in the boxes above and your win, explained, shows up here.</span>';
    }

    update() {
      const r = this.root;
      r.getElementById('nbubble').innerHTML = this.nmsg(false);
      r.getElementById('wbubble').innerHTML = this.wmsg(false);
    }

    toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }

    savePDF() {
      if (SC.inFrame) this.toast(SC.PREVIEW);
      const s = this.s;
      SC.printSheet(SC.sheet('Breaking Imposter Syndrome', `
<p class="lbl">Imposter moments</p>
<table><thead><tr><th style="width:18%">When</th><th style="width:30%">What was happening</th><th>What the voice said</th><th style="width:20%">Traps</th></tr></thead><tbody>
${s.moments.length ? s.moments.map(m => `<tr style="vertical-align:top"><td>${SC.esc(m.when)}</td><td>${SC.esc(m.what)}</td><td>${SC.esc(m.said)}</td><td>${m.traps.map(t => TRAPS.find(x => x[0] === t)[1]).join(', ')}</td></tr>`).join('') : '<tr><td colspan="4">&nbsp;</td></tr>'}
</tbody></table>
<p class="lbl">My proof</p>
<table><tbody>${s.proof.length ? s.proof.map(p => `<tr><td style="width:22%">${KINDS.find(k => k[0] === p.kind)[1]}</td><td>${SC.esc(p.text)}</td><td style="width:18%">${SC.esc(p.when)}</td></tr>`).join('') : '<tr><td>&nbsp;</td></tr>'}</tbody></table>
<p class="lbl">Who I could tell${s.who.trim() ? ': ' + SC.esc(s.who.trim()) : ''}</p><div class="box">${SC.nl(s.line) || '&nbsp;'}</div>
<p class="lbl">A win, explained</p><div class="box">${SC.esc(this.wmsg(true)) || '&nbsp;'}</div>`, 'Adapted from the Shift Collab Breaking Imposter Syndrome worksheet'));
    }
  }
  customElements.define('shift-imposter', ShiftImposter);
})();

})();
