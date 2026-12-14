/* ptsd-checklist: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before ptsd-checklist.js'); return; }
  SC.tags['ptsd-checklist'] = 'shift-ptsd';
  const MARK = '__MARK__';
/*@include screener*/
  const SCALE = [['Not at all', 0], ['A little bit', 1], ['Moderately', 2], ['Quite a bit', 3], ['Extremely', 4]];
  const Q = [
    'Repeated, disturbing, and unwanted memories of the stressful experience',
    'Repeated, disturbing dreams of the stressful experience',
    'Suddenly feeling or acting as if the stressful experience were actually happening again (as if you were actually back there reliving it)',
    'Feeling very upset when something reminded you of the stressful experience',
    'Having strong physical reactions when something reminded you of the stressful experience (for example, heart pounding, trouble breathing, sweating)',
    'Avoiding memories, thoughts, or feelings related to the stressful experience',
    'Avoiding external reminders of the stressful experience (for example, people, places, conversations, activities, objects, or situations)',
    'Trouble remembering important parts of the stressful experience',
    'Having strong negative beliefs about yourself, other people, or the world (for example, having thoughts such as: I am bad, there is something seriously wrong with me, no one can be trusted, the world is completely dangerous)',
    'Blaming yourself or someone else for the stressful experience or what happened after it',
    'Having strong negative feelings such as fear, horror, anger, guilt, or shame',
    'Loss of interest in activities that you used to enjoy',
    'Feeling distant or cut off from other people',
    'Trouble experiencing positive feelings (for example, being unable to feel happiness or have loving feelings for people close to you)',
    'Irritable behaviour, angry outbursts, or acting aggressively',
    'Taking too many risks or doing things that could cause you harm',
    'Being “superalert” or watchful or on guard',
    'Feeling jumpy or easily startled',
    'Having difficulty concentrating',
    'Trouble falling or staying asleep'
  ];
  const BANDS = [[31, 'Below the usual cut-off'], [81, 'At or above the usual cut-off']];
  const TEXT = {
    'Below the usual cut-off': 'Your score is below the level usually used to flag possible PTSD. If a stressful experience is still weighing on you, it is worth talking through. A therapist can help you make sense of it.',
    'At or above the usual cut-off': 'Your score is at or above the level often used to flag possible PTSD (around 31 to 33). This is not a diagnosis, but it is a good reason to talk with a therapist who works with trauma, or with your doctor. Trauma responses are very treatable.'
  };
  screener({
    tag: 'shift-ptsd', mark: MARK, sheetTitle: 'PCL-5 PTSD Self-Check',
    title: 'PTSD <em>self-check</em>',
    lead: 'The PCL-5 is a widely used checklist of reactions people can have after a very stressful experience. It takes about five minutes. Think of one experience as you answer. Your answers stay on this page, and you can save your results to share with a therapist or doctor.',
    stem: 'In the past month, how much were you bothered by:',
    scales: { s: SCALE },
    sections: [{ key: 'main', items: Q.map((t, i) => ({ id: 'q' + (i + 1), text: t, scale: 's' })) }],
    notDx: 'This is a self-check, not a diagnosis. Scores run from 0 to 80. A therapist or doctor can talk through what your answers mean for you.',
    credit: 'PTSD Checklist for DSM-5 (PCL-5) by Weathers, Litz, Keane, Palmieri, Marx and Schnurr (2013), National Center for PTSD. In the public domain',
    result(s, its) {
      const score = its.reduce((t, it) => t + (s.a[it.id] || 0), 0);
      const band = BANDS.find(([up]) => score < up)[1];
      return { rows: [{ score, max: 80, bands: BANDS, discrete: true, band, text: TEXT[band] }] };
    }
  });
})();
