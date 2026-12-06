/* phq-9: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC || !SC.screener) { console.error('Shift tools: kit.js (1.4+) must load before phq-9.js'); return; }
  SC.tags['phq-9'] = 'shift-phq9';
  const MARK = '__MARK__';
  const OFTEN = [['Not at all', 0], ['Several days', 1], ['More than half the days', 2], ['Nearly every day', 3]];
  const DIFF = [['Not difficult at all', 0], ['Somewhat difficult', 1], ['Very difficult', 2], ['Extremely difficult', 3]];
  const Q = [
    'Little interest or pleasure in doing things',
    'Feeling down, depressed, or hopeless',
    'Trouble falling or staying asleep, or sleeping too much',
    'Feeling tired or having little energy',
    'Poor appetite or overeating',
    'Feeling bad about yourself, or that you are a failure or have let yourself or your family down',
    'Trouble concentrating on things, such as reading the newspaper or watching television',
    'Moving or speaking so slowly that other people could have noticed. Or the opposite: being so fidgety or restless that you have been moving around a lot more than usual',
    'Thoughts that you would be better off dead, or of hurting yourself in some way'
  ];
  const BANDS = [[5, 'Minimal'], [10, 'Mild'], [15, 'Moderate'], [20, 'Moderately severe'], [28, 'Severe']];
  const TEXT = {
    'Minimal': 'Your answers suggest few or no symptoms of depression over the last two weeks. If something still feels off, it is always okay to talk to someone.',
    'Mild': 'Your answers suggest mild symptoms of depression. It is worth keeping an eye on how you feel, and talking it through with a therapist can help before things build.',
    'Moderate': 'Your answers suggest moderate symptoms of depression. Talking with a therapist or your doctor is a good next step.',
    'Moderately severe': 'Your answers suggest moderately severe symptoms of depression. We encourage you to speak with a therapist or your doctor soon. Support can make a real difference.',
    'Severe': 'Your answers suggest severe symptoms of depression. Please reach out to your doctor or a therapist soon. You do not have to manage this on your own.'
  };
  SC.screener({
    tag: 'shift-phq9', mark: MARK, sheetTitle: 'PHQ-9 Depression Self-Check',
    title: 'Depression <em>self-check</em>',
    lead: 'The PHQ-9 is a short, widely used questionnaire that helps you notice symptoms of depression. It takes about two minutes. Your answers stay on this page, and you can save your results to share with a therapist or doctor.',
    stem: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
    scales: { often: OFTEN, diff: DIFF },
    sections: [{ key: 'main', items: Q.map((t, i) => ({ id: 'q' + (i + 1), text: t, scale: 'often', alert: i === 8 ? v => v > 0 : null })) }],
    after: { id: 'diff', text: 'If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?', scale: 'diff' },
    credit: 'PHQ-9 developed by Drs. Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke and colleagues, with an educational grant from Pfizer Inc. No permission required to reproduce, translate, display or distribute',
    result(s, its) {
      const score = its.reduce((t, it) => t + (s.a[it.id] || 0), 0);
      const band = BANDS.find(([up]) => score < up)[1];
      return { alert: s.a.q9 > 0, rows: [{ score, max: 27, bands: BANDS, discrete: true, band, text: TEXT[band] }] };
    }
  });
})();
