// hints.js — tiered hints: gentle first, explicit later. Each costs time/score.
const HINTS = {
  lock1:[
    'Hint: the note and the great stopped clock agree on one exact time.',
    'Hint: the great clock stopped at 11:47. Set the desk clock to 11:47, then try the drawer.',
    'Hint: desk clock — hour 11, minute 47. Press "Try the drawer".',
  ],
  lock2:[
    'Hint: brass opens the panel; the loose gear makes the crank sing; the sheet music knows the tune.',
    'Hint: use the brass key on the music cabinet, fit the gear, crank it, then play the circled notes.',
    'Hint: piano keys in this order: 3 - 1 - 4 - 2 - 5.',
  ],
  lock3:[
    'Hint: silver for the padlock, the lens for the carving, then make three clocks agree.',
    'Hint: read the inscription through the lens. Three hanging clocks, one chime, at twelve.',
    'Hint: set hanging clocks A, B and C all to 12:00, then ring them together. The cuckoo pays the gold key.',
  ],
  door:[
    'Hint: the ledger\u2019s order was brass, silver, gold.',
    'Hint: silver key on the padlock first; gold key last, after the cuckoo drops it.',
    'Hint: select the gold key, then click the door.',
  ],
  coins:[
    'Hint: five coins hide where things rattle, weigh, glint or lift.',
    'Hint: painting, vase, boot, floorboard (spoon), under the cabinet (magnet + string).',
    'Hint: click each of those five places with the right tool selected where needed.',
  ],
};
export function currentLock(state){
  if(!state.locks[0]) return 'lock1';
  if(!state.locks[1]) return 'lock2';
  if(!state.locks[2]) return 'lock3';
  return 'door';
}
export function nextHint(state, topic){
  const key = topic || currentLock(state);
  const list = HINTS[key] || HINTS.lock1;
  const tier = Math.min(state.hintTiers[key]||0, list.length-1);
  state.hintTiers[key] = (state.hintTiers[key]||0)+1;
  state.hintsUsed++;
  return list[tier];
}
