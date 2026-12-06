/* sensory-experiences: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before sensory-experiences.js'); return; }
  SC.tags['sensory-experiences'] = 'shift-sensory';
  const MARK = '__MARK__';
/*@include ideaboard*/
  ideaboard({
    tag: 'shift-sensory', mark: MARK, sheetTitle: 'My Calming Senses Kit',
    title: 'Sensory <em>experiences</em>',
    lead: 'Your senses are one of the quickest ways back to calm. When stress builds, a familiar smell, a soft texture or a favourite sound can tell your body it is safe to settle. Build a short list of what works for you, so it is ready when you need it.',
    step1Label: 'Your five senses', step1Title: 'What helps you <em>relax?</em>',
    step1Sub: 'Tap anything that soothes you, or add your own. Specific is better: “lavender hand cream” beats “nice smells.”',
    maxPer: 5,
    groups: [
      { key: 'sight', badge: '1', name: 'Sight', ideas: ['Watching the sky or clouds', 'A photo of a favourite place', 'Candlelight', 'Plants or greenery', 'Water moving'], ph: 'e.g. My dog asleep' },
      { key: 'smell', badge: '2', name: 'Smell', ideas: ['Lavender or eucalyptus', 'Fresh coffee', 'Clean laundry', 'Baking', 'Fresh air after rain'], ph: 'e.g. My grandmother’s perfume' },
      { key: 'touch', badge: '3', name: 'Touch', ideas: ['A soft blanket', 'A warm shower', 'Holding a warm mug', 'Petting an animal', 'A weighted blanket'], ph: 'e.g. Smooth stone in my pocket' },
      { key: 'taste', badge: '4', name: 'Taste', ideas: ['Herbal tea', 'Peppermint', 'Dark chocolate', 'A cold glass of water', 'A favourite comfort food'], ph: 'e.g. Sour candy' },
      { key: 'hearing', badge: '5', name: 'Hearing', ideas: ['Rain or nature sounds', 'A calming playlist', 'Silence', 'A familiar voice', 'Birdsong'], ph: 'e.g. Lo-fi beats' }
    ],
    pickLabel: 'Your go-to', pickTitle: 'Which one will you reach for <em>first?</em>',
    pickSub: 'Pick the one that is easiest to get to when stress hits.',
    extras: [{ key: 'where', label: 'Where will you keep it or find it?', short: 'Where', ph: 'e.g. Tea in my desk drawer' }, { key: 'when', label: 'When do you most need it?', short: 'When I need it', ph: 'e.g. After hard meetings' }],
    oneLabel: 'My first go-to', planTitle: 'My calming senses <em>kit</em>', groupHead: 'Sense', copyLabel: 'Copy my kit',
    sheetNote: 'Tip: when you feel overwhelmed, try naming 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell and 1 you can taste.',
    credit: 'Adapted from the Shift Collab Sensory Experiences worksheet'
  });
})();
