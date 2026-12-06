/* gad-7: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC || !SC.screener) { console.error('Shift tools: kit.js (1.4+) must load before gad-7.js'); return; }
  SC.tags['gad-7'] = 'shift-gad7';
  const MARK = '__MARK__';
  const OFTEN = [['Not at all', 0], ['Several days', 1], ['More than half the days', 2], ['Nearly every day', 3]];
  const DIFF = [['Not difficult at all', 0], ['Somewhat difficult', 1], ['Very difficult', 2], ['Extremely difficult', 3]];
  const Q = [
    'Feeling nervous, anxious, or on edge',
    'Not being able to stop or control worrying',
    'Worrying too much about different things',
    'Trouble relaxing',
    'Being so restless that it is hard to sit still',
    'Becoming easily annoyed or irritable',
    'Feeling afraid, as if something awful might happen'
  ];
  const BANDS = [[5, 'Minimal'], [10, 'Mild'], [15, 'Moderate'], [22, 'Severe']];
  const TEXT = {
    'Minimal': 'Your answers suggest few or no symptoms of anxiety over the last two weeks. If something still feels off, it is always okay to talk to someone.',
    'Mild': 'Your answers suggest mild symptoms of anxiety. It is worth noticing what is driving the worry, and a therapist can help you build tools before it grows.',
    'Moderate': 'Your answers suggest moderate symptoms of anxiety. Talking with a therapist or your doctor is a good next step.',
    'Severe': 'Your answers suggest severe symptoms of anxiety. We encourage you to reach out to a therapist or your doctor soon. Anxiety is very treatable, and you do not have to manage it on your own.'
  };
  SC.screener({
    tag: 'shift-gad7', mark: MARK, sheetTitle: 'GAD-7 Anxiety Self-Check',
    title: 'Anxiety <em>self-check</em>',
    lead: 'The GAD-7 is a short, widely used questionnaire that helps you notice symptoms of anxiety. It takes about two minutes. Your answers stay on this page, and you can save your results to share with a therapist or doctor.',
    stem: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
    scales: { often: OFTEN, diff: DIFF },
    sections: [{ key: 'main', items: Q.map((t, i) => ({ id: 'q' + (i + 1), text: t, scale: 'often' })) }],
    after: { id: 'diff', text: 'If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?', scale: 'diff' },
    credit: 'GAD-7 developed by Drs. Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke and colleagues, with an educational grant from Pfizer Inc. No permission required to reproduce, translate, display or distribute',
    result(s, its) {
      const score = its.reduce((t, it) => t + (s.a[it.id] || 0), 0);
      const band = BANDS.find(([up]) => score < up)[1];
      return { rows: [{ score, max: 21, bands: BANDS, discrete: true, band, text: TEXT[band] }] };
    }
  });
})();
