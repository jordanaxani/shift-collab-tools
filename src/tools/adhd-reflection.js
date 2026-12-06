/* adhd-reflection: Tools by Shift Collab. Needs kit.js loaded first. */
(() => {
  const SC = window.ShiftTools;
  if (!SC) { console.error('Shift tools: kit.js must load before adhd-reflection.js'); return; }
  SC.tags['adhd-reflection'] = 'shift-adhd-reflection';
  const MARK = '__MARK__';
/*@include prompts*/
  prompts({
    tag: 'shift-adhd-reflection', mark: MARK, sheetTitle: 'ADHD Reflection',
    title: 'ADHD <em>reflection</em>',
    lead: 'When something goes sideways, the inner critic is often quick and loud, especially with ADHD. These six questions help you slow down, notice that voice, and answer it with something kinder and more realistic. Come back to it whenever you need a reminder of your strengths.',
    sections: [{ title: 'Reflection questions', prompts: [
      { id: 'happened', q: 'What happened?', ph: 'e.g. I missed a deadline I’d promised my manager.' },
      { id: 'critic', q: 'What did your inner critic say?', ph: 'e.g. You always do this. You can’t be trusted with anything.' },
      { id: 'feel', q: 'How did that make you feel?', hint: 'Tap any that fit, or write your own.', chips: ['Frustrated', 'Ashamed', 'Overwhelmed', 'Anxious', 'Embarrassed', 'Defeated', 'Angry', 'Sad'] },
      { id: 'friend', q: 'What would you say to a friend going through this?' },
      { id: 'kind', q: 'What’s a kind, true thing you could say to yourself?', ph: 'e.g. I dropped one ball in a really full week. I can fix this and plan better next time.' },
      { id: 'need', q: 'What do you need right now?', hint: 'Tap any that fit, or write your own.', chips: ['Rest', 'A short break', 'Movement', 'Food or water', 'Reassurance', 'Help with a task', 'Someone to talk to', 'Time alone'] }
    ] }],
    closing: 'ADHD can make some things genuinely harder. That isn’t a character flaw. Noticing the critic and answering it kindly is a skill, and it gets easier with practice.',
    credit: 'Adapted from the Shift Collab ADHD Reflection Worksheet. Bring this to your next therapy session'
  });
})();
