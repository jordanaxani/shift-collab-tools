/* perceived-stress-scale: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before perceived-stress-scale.js'); return; }
  SC.tags['perceived-stress-scale'] = 'shift-pss';
  const MARK = '__MARK__';
/*@include screener*/
  const OFTEN = [['Never', 0], ['Almost never', 1], ['Sometimes', 2], ['Fairly often', 3], ['Very often', 4]];
  const OFTEN_R = OFTEN.map(([l, v]) => [l, 4 - v]); // positive items are scored in reverse
  const Q = [
    ['been upset because of something that happened unexpectedly', 0],
    ['felt that you were unable to control the important things in your life', 0],
    ['felt nervous and “stressed”', 0],
    ['felt confident about your ability to handle your personal problems', 1],
    ['felt that things were going your way', 1],
    ['found that you could not cope with all the things that you had to do', 0],
    ['been able to control irritations in your life', 1],
    ['felt that you were on top of things', 1],
    ['been angered because of things that were outside of your control', 0],
    ['felt difficulties were piling up so high that you could not overcome them', 0]
  ];
  const BANDS = [[14, 'Low'], [27, 'Moderate'], [41, 'High']];
  const TEXT = {
    'Low': 'Your answers suggest low perceived stress over the last month. Keep doing what is working, and notice what helps you stay steady.',
    'Moderate': 'Your answers suggest moderate perceived stress. That is common, and it is worth paying attention to what is driving it. A therapist can help you sort out what is in your control.',
    'High': 'Your answers suggest high perceived stress. Stress at this level can wear you down over time. Talking with a therapist or your doctor is a good next step.'
  };
  screener({
    tag: 'shift-pss', mark: MARK, sheetTitle: 'Perceived Stress Scale Self-Check',
    title: 'Stress <em>self-check</em>',
    lead: 'The Perceived Stress Scale (PSS-10) is one of the most widely used ways to measure how stressful life has felt lately. It takes about two minutes. Your answers stay on this page, and you can save your results to share with a therapist or doctor.',
    stem: 'In the last month, how often have you…',
    scales: { o: OFTEN, r: OFTEN_R },
    sections: [{ key: 'main', items: Q.map(([t, rev], i) => ({ id: 'q' + (i + 1), text: t.charAt(0).toUpperCase() + t.slice(1), scale: rev ? 'r' : 'o' })) }],
    notDx: 'This is a self-check, not a diagnosis. Scores run from 0 to 40. Use it as a starting point for a conversation.',
    credit: 'Perceived Stress Scale by Sheldon Cohen, Tom Kamarck and Robin Mermelstein (1983). Used for educational purposes',
    result(s, its) {
      const score = its.reduce((t, it) => t + (s.a[it.id] || 0), 0);
      const band = BANDS.find(([up]) => score < up)[1];
      return { rows: [{ score, max: 40, bands: BANDS, discrete: true, band, text: TEXT[band] }] };
    }
  });
})();
