/* burnout-inventory: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC || !SC.screener) { console.error('Shift tools: kit.js (1.4+) must load before burnout-inventory.js'); return; }
  SC.tags['burnout-inventory'] = 'shift-burnout';
  const MARK = '__MARK__';
  const FREQ = [['Always', 100], ['Often', 75], ['Sometimes', 50], ['Seldom', 25], ['Never or almost never', 0]];
  const DEG = [['To a very high degree', 100], ['To a high degree', 75], ['Somewhat', 50], ['To a low degree', 25], ['To a very low degree', 0]];
  const P = ['How often do you feel tired?', 'How often are you physically exhausted?', 'How often are you emotionally exhausted?', 'How often do you think: "I can\'t take it anymore"?', 'How often do you feel worn out?', 'How often do you feel weak and susceptible to illness?'];
  const W = [['Is your work emotionally exhausting?', 'deg'], ['Do you feel burnt out because of your work?', 'deg'], ['Does your work frustrate you?', 'deg'], ['Do you feel worn out at the end of the working day?', 'freq'], ['Are you exhausted in the morning at the thought of another day at work?', 'freq'], ['Do you feel that every working hour is tiring for you?', 'freq'], ['Do you have enough energy for family and friends during leisure time?', 'freq', true]];
  const C = [['Do you find it hard to work with clients?', 'deg'], ['Do you find it frustrating to work with clients?', 'deg'], ['Does it drain your energy to work with clients?', 'deg'], ['Do you feel that you give more than you get back when you work with clients?', 'deg'], ['Are you tired of working with clients?', 'freq'], ['Do you sometimes wonder how long you will be able to continue working with clients?', 'freq']];
  const BANDS = [[50, 'Low'], [75, 'Moderate'], [100, 'High']];
  const TXT = {
    personal: { Low: 'Your overall energy looks fairly protected right now.', Moderate: 'You are carrying a fair amount of physical and emotional tiredness. This is a good moment to look at what is draining you and what helps you recover.', High: 'You are showing signs of deep, prolonged exhaustion. This is worth taking seriously. A therapist can help you sort out what is driving it and what needs to change.' },
    work: { Low: 'Work does not seem to be wearing you down much right now.', Moderate: 'Work is taking a real toll on your energy. Notice which parts of the job cost you most, and where you have room to set limits.', High: 'Your work looks like a major source of exhaustion. Talking it through with a therapist can help you find what is in your control and what support you need.' },
    client: { Low: 'Working with people seems to be sustainable for you right now.', Moderate: 'Working with clients is costing you energy. Supervision, peer support and recovery time between clients can help.', High: 'Working with clients is very draining right now. This is a common sign of compassion fatigue, and it is worth getting support for.' }
  };
  const avg = (s, ids) => { const v = ids.filter(id => id in s.a).map(id => s.a[id]); return v.length < 3 ? null : Math.round(v.reduce((t, x) => t + x, 0) / v.length); };
  const mk = (pre, list) => list.map(([t, sc, rev], i) => ({ id: pre + (i + 1), text: t, scale: rev ? sc + 'R' : sc }));
  SC.screener({
    tag: 'shift-burnout', mark: MARK, sheetTitle: 'Burnout Self-Check',
    title: 'Burnout <em>self-check</em>',
    lead: 'This uses the Copenhagen Burnout Inventory, a research-based questionnaire that looks at three kinds of burnout: personal, work-related and client-related. It takes about three minutes. Your answers stay on this page.',
    stem: 'Choose the answer that fits best.',
    scales: { freq: FREQ, deg: DEG, freqR: FREQ.map(([l, v]) => [l, 100 - v]) },
    sections: [
      { key: 'p', title: '1 · Personal burnout', stem: 'How you have been feeling lately, in general.', items: P.map((t, i) => ({ id: 'p' + (i + 1), text: t, scale: 'freq' })) },
      { key: 'w', title: '2 · Work-related burnout', stem: 'How your work affects you. Work can be paid or unpaid, including school or caregiving.', skip: 'This section doesn’t apply to me right now', items: mk('w', W) },
      { key: 'c', title: '3 · Client-related burnout', stem: 'If you work directly with people, such as clients, patients, students or customers.', skip: 'I don’t work directly with clients', items: mk('c', C) }
    ],
    resultTitle: 'Your burnout <em>profile</em>',
    notDx: 'This is a self-check, not a diagnosis. Scores run from 0 to 100, and 50 or higher on a scale is generally a sign of burnout worth paying attention to. Use it as a starting point for a conversation.',
    credit: 'Copenhagen Burnout Inventory by Kristensen, Borritz, Villadsen and Christensen (2005), National Research Centre for the Working Environment, Denmark. Free to use',
    result(s) {
      const rows = [];
      [['p', 'Personal burnout', 'personal', 6], ['w', 'Work-related burnout', 'work', 7], ['c', 'Client-related burnout', 'client', 6]].forEach(([k, label, key, n]) => {
        if (s.skip[k]) return;
        const score = avg(s, Array.from({ length: n }, (_, i) => k + (i + 1)));
        if (score == null) return;
        const band = BANDS.find(([up]) => score < up || up === 100)[1];
        rows.push({ label, score, max: 100, bands: BANDS, band, text: TXT[key][band] });
      });
      return rows.length ? { rows } : null;
    }
  });
})();
