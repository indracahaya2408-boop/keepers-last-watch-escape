// The Keeper's Last Watch — puzzle constants for a one-room lighthouse escape.
// Every code is discoverable inside the room itself; nothing is guessed:
//   drawer keypad  <- chalk numerals the lamplight reveals on the wall
//   safe dial      <- numbers the moonbeam projects onto the rug
//   door keypad    <- the year on the brass plaque above the door, in plain sight
export const VIEW = { width: 1280, height: 720 };

export const DRAWER_CODE = '739';
export const SAFE_COMBINATION = [18, 44, 7];
export const DOOR_CODE = '1894';
export const PLAQUE_YEAR = '1894';

export const ITEMS = {
  matches: { name: 'Brass Matches', icon: 'matches', blurb: 'Dry, thank the sea. For the oil lamp.' },
  ironKey: { name: 'Iron Key', icon: 'ironKey', blurb: 'Cold and heavy. It fits the glass cabinet.' },
  logPage: { name: 'Torn Log Page', icon: 'logPage', blurb: '"Crank first, oil second, moon does the rest."' },
  crank: { name: 'Crank Handle', icon: 'crank', blurb: 'For the storm-shutter winch by the window.' },
  oilCan: { name: 'Oil Can', icon: 'oilCan', blurb: 'Whale oil. A rusty winch drinks it gladly.' },
  greatKey: { name: 'Great Door Key', icon: 'greatKey', blurb: 'The padlock on the door has met its match.' },
};

export const OBJECTIVES = [
  'The storm slammed the door. Three locks hold it. Search the room.',
  'Light the oil lamp — the dark is hiding something.',
  'Lamplight shows chalk numerals. Somewhere wants three digits.',
  'The drawer gave up an iron key. What does it open?',
  'A crank and an oil can. The winch by the window looks thirsty.',
  'Oil the winch, fit the crank, and let the moon in.',
  'The moonbeam writes on the rug. The wall safe is listening.',
  'The great key is yours. Padlock, keypad, chain — in any order.',
  'Out. Into the dawn, keeper.',
];

export const HINTS = [
  'Your raincoat hangs by the cabinet. Keepers keep matches in pockets.',
  'Click the oil lamp on the desk. Chalk only shows in warm light.',
  'Read the chalk above the desk: VII, III, IX. Roman numerals, keeper.',
  'The glass cabinet on the left has an iron keyhole.',
  'Rust first: oil can on the winch, then the crank handle.',
  'Click the winch three times. The shutter is heavier than it looks.',
  'Three numbers glow on the rug. Turn the safe dial to each, pressing SET.',
  'Padlock takes the great key. Keypad takes a year — read the plaque. Then the chain.',
  'Biscuit the cat approves of you.',
];
