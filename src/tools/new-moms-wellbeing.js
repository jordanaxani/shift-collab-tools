/* new-moms-wellbeing: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before new-moms-wellbeing.js'); return; }
  SC.tags['new-moms-wellbeing'] = 'shift-nests';
  const MARK = '__MARK__';
/*@include ideaboard*/
  ideaboard({
    tag: 'shift-nests', mark: MARK, sheetTitle: 'My NESTS Wellbeing Plan',
    title: 'Wellbeing for new <em>moms</em>',
    lead: 'Caring for a baby leaves very little time for yourself. NESTS is an easy way to remember the basics of wellbeing: nutrition, exercise, sleep, time for yourself and support. Choose a few small ideas that fit your real day, then pick just one to try this week.',
    step1Label: 'Your NESTS', step1Title: 'Small things that <em>help</em>',
    step1Sub: 'Tap any ideas that would work in your life right now, or add your own. Small steps count.',
    groups: [
      { key: 'n', badge: 'N', name: 'Nutrition', blurb: 'Simple, nourishing food, and water when you can.', ideas: ['Keep favourite snacks within reach', 'A filled water bottle by the couch', 'Easy one-pan meals', 'Ask for freezer-friendly meals', 'Grocery delivery'], ph: 'e.g. Overnight oats' },
      { key: 'e', badge: 'E', name: 'Exercise', blurb: 'Gentle movement for mood, energy and stress.', ideas: ['A short walk', 'Gentle yoga or stretching', 'Walk with baby in the carrier or stroller', 'Ask for cover so I can move', 'Dance in the kitchen'], ph: 'e.g. Postnatal class' },
      { key: 's', badge: 'S', name: 'Sleep and rest', blurb: 'Rest when you can, and give yourself permission to recharge.', ideas: ['Rest during baby’s naps', 'Ask for help with bedtime or mornings', 'Invite someone over so I can nap', 'Go to bed early once a week', 'Lie down, even if I don’t sleep'], ph: 'e.g. Earplugs for one night shift' },
      { key: 't', badge: 'T', name: 'Time for yourself', blurb: 'Small moments that bring joy and calm.', ideas: ['A bath or long shower', 'Reading a few pages', 'A hobby, even 10 minutes', 'Connecting with a friend', 'Ask for solo time on the weekend'], ph: 'e.g. Coffee alone' },
      { key: 'su', badge: 'S', name: 'Support', blurb: 'You don’t have to do this alone. Every parent needs support.', ideas: ['Someone who can help with childcare', 'Someone who can help with meals', 'Someone I can talk to honestly', 'A local or online parent group', 'Talking to a therapist'], ph: 'e.g. My sister on Tuesdays' }
    ],
    pickLabel: 'This week', pickTitle: 'What is one thing you can <em>try?</em>',
    pickSub: 'Choose just one. If it doesn’t happen, that’s okay. Try again, or pick something smaller.',
    extras: [{ key: 'when', label: 'When could you try it?', short: 'When', ph: 'e.g. Saturday morning' }, { key: 'who', label: 'Who could help make it happen?', short: 'Who can help', ph: 'e.g. My partner takes the baby' }],
    planTitle: 'My one-hour <em>wellbeing</em> plan', groupHead: 'NESTS',
    sheetNote: 'If you are feeling low, anxious or not like yourself for more than two weeks, talk to your doctor, midwife or a therapist. Support helps, and you deserve it.',
    credit: 'NESTS is adapted from the BC Reproductive Mental Health Program, Coping with Depression during Pregnancy and Following the Birth. Adapted from the Shift Collab My One-Hour Wellbeing Plan for new moms'
  });
})();
