/* imposter-phenomenon: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before imposter-phenomenon.js'); return; }
  SC.tags['imposter-phenomenon'] = 'shift-imposter-scale';
  const MARK = '__MARK__';
/*@include screener*/
  const TRUE = [['Not at all true', 1], ['Rarely', 2], ['Sometimes', 3], ['Often', 4], ['Very true', 5]];
  const Q = [
    'I have often succeeded on a test or task even though I was afraid that I would not do well before I undertook the task.',
    'I can give the impression that I’m more competent than I really am.',
    'I avoid evaluations if possible and have a dread of others evaluating me.',
    'When people praise me for something I’ve accomplished, I’m afraid I won’t be able to live up to their expectations of me in the future.',
    'I sometimes think I obtained my present position or gained my present success because I happened to be in the right place at the right time or knew the right people.',
    'I’m afraid people important to me may find out that I’m not as capable as they think I am.',
    'I tend to remember the incidents in which I have not done my best more than those times I have done my best.',
    'I rarely do a project or task as well as I’d like to do it.',
    'Sometimes I feel or believe that my success in my life or in my job has been the result of some kind of error.',
    'It’s hard for me to accept compliments or praise about my intelligence or accomplishments.',
    'At times, I feel my success has been due to some kind of luck.',
    'I’m disappointed at times in my present accomplishments and think I should have accomplished much more.',
    'Sometimes I’m afraid others will discover how much knowledge or ability I really lack.',
    'I’m often afraid that I may fail at a new assignment or undertaking even though I generally do well at what I attempt.',
    'When I’ve succeeded at something and received recognition for my accomplishments, I have doubts that I can keep repeating that success.',
    'If I receive a great deal of praise and recognition for something I’ve accomplished, I tend to discount the importance of what I’ve done.',
    'I often compare my ability to those around me and think they may be more intelligent than I am.',
    'I often worry about not succeeding with a project or examination, even though others around me have considerable confidence that I will do well.',
    'If I’m going to receive a promotion or gain recognition of some kind, I hesitate to tell others until it is an accomplished fact.',
    'I feel bad and discouraged if I’m not “the best” or at least “very special” in situations that involve achievement.'
  ];
  const BANDS = [[41, 'Few'], [61, 'Moderate'], [81, 'Frequent'], [101, 'Intense']];
  const TEXT = {
    'Few': 'Your answers suggest few imposter feelings. Self-doubt can still show up in new or high-pressure moments, and that is normal.',
    'Moderate': 'Your answers suggest moderate imposter feelings. You may sometimes discount your success or worry about being found out. Naming the pattern is a good first step.',
    'Frequent': 'Your answers suggest frequent imposter feelings. Worry about not measuring up may be shaping how you work and how you feel about your success. A therapist can help you loosen that grip.',
    'Intense': 'Your answers suggest intense imposter feelings. Living with that much self-doubt is exhausting. Talking it through with a therapist can help you see your abilities more clearly.'
  };
  screener({
    tag: 'shift-imposter-scale', mark: MARK, sheetTitle: 'Imposter Phenomenon Self-Check',
    title: 'Imposter phenomenon <em>self-check</em>',
    lead: 'This questionnaire looks at how often imposter feelings, like doubting your success or fearing you will be found out, show up for you. It takes about five minutes. Your answers stay on this page, and you can save your results to share with a therapist.',
    stem: 'How true is each statement of you? Answer with your first reaction.',
    scales: { t: TRUE },
    sections: [{ key: 'main', items: Q.map((t, i) => ({ id: 'q' + (i + 1), text: t, scale: 't' })) }],
    notDx: 'This is a self-check, not a diagnosis. Scores run from 20 to 100. Use it as a starting point for a conversation.',
    credit: 'Clance Impostor Phenomenon Scale, from The Impostor Phenomenon: When Success Makes You Feel Like a Fake (pp. 20-22), by Pauline Rose Clance, Ph.D., ABPP. Copyright 1985 by Pauline Rose Clance. Used with permission. Do not reproduce without permission from Pauline Rose Clance',
    result(s, its) {
      const score = its.reduce((t, it) => t + (s.a[it.id] || 0), 0);
      const band = BANDS.find(([up]) => score < up)[1];
      return { rows: [{ score, max: 100, bands: BANDS, discrete: true, band, text: TEXT[band] }] };
    }
  });
})();
