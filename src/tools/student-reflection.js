/* student-reflection: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before student-reflection.js'); return; }
  SC.tags['student-reflection'] = 'shift-student-reflection';
  const MARK = '__MARK__';
/*@include prompts*/
  prompts({
    tag: 'shift-student-reflection', mark: MARK, sheetTitle: 'Pause and Reflect: Guided Prompts for Students',
    title: 'Pause and <em>reflect</em>',
    lead: 'Guided prompts for navigating post-secondary stress. Answer as many or as few as you like, in any order. Try “One at a time” if a long list feels like too much right now.',
    sections: [
      { title: 'Self-awareness and emotional check-in', prompts: [
        { id: 'emo', q: 'What emotions have been most present for you this week?', chips: ['Stressed', 'Anxious', 'Tired', 'Motivated', 'Lonely', 'Hopeful', 'Overwhelmed', 'Content'] },
        { id: 'when', q: 'When do you notice your stress levels rising the most?', hint: 'Specific times, classes or situations.' },
        { id: 'body', q: 'How do you typically notice stress showing up in your body or mind?' }
      ] },
      { title: 'Academic stress and performance', prompts: [
        { id: 'expect', q: 'What academic expectations are you holding yourself to right now? Are they realistic or flexible?' },
        { id: 'load', q: 'When you think about your workload, what feels most overwhelming? What feels most manageable?' },
        { id: 'strat', q: 'What strategies have helped you stay on track, even when you didn’t feel motivated?' }
      ] },
      { title: 'Thought patterns and inner critic', prompts: [
        { id: 'critic', q: 'What does your inner critic say when you’re stressed about school?' },
        { id: 'compassion', q: 'How might you respond to yourself with compassion in those moments?' },
        { id: 'friend', q: 'If a friend was in your shoes, what would you tell them?' }
      ] },
      { title: 'Values and motivation', prompts: [
        { id: 'why', q: 'Why are you pursuing your studies, and how do your daily efforts connect back to that bigger picture?' },
        { id: 'values', q: 'What personal values feel important to you this semester?', chips: ['Curiosity', 'Perseverance', 'Balance', 'Growth', 'Connection', 'Creativity', 'Independence', 'Integrity'] },
        { id: 'honor', q: 'How might you honour your values even during stressful times?' }
      ] },
      { title: 'Coping and support', prompts: [
        { id: 'recharge', q: 'What has helped you de-stress or recharge recently?' },
        { id: 'supports', q: 'Who or what supports are available that you haven’t leaned on yet?', hint: 'Campus counselling, a TA or professor, academic advising, friends, family.' },
        { id: 'shift', q: 'What’s one small shift you can make this week to support your wellbeing?' }
      ] },
      { title: 'Balance and boundaries', prompts: [
        { id: 'balance', q: 'How are you balancing school with rest, fun and relationships?' },
        { id: 'boundary', q: 'Where might you need to set a boundary, with yourself, your time or with others?' },
        { id: 'joy', q: 'What’s one activity that feels grounding or joyful that you’d like to make space for this week?' }
      ] }
    ],
    credit: 'Adapted from the Shift Collab Pause and Reflect: Guided Prompts for Students worksheet'
  });
})();
