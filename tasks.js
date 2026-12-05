// THE CONTENT OF THE APP: three games, each a round of short tasks. app.js is the engine.
//
// Every line a child hears is a recorded file in ljud/<id>.mp3 (made with Shipholm's speak, voice omni;
// the texts are in ljud/lines.json). Nothing here needs to be read by the child: the text is for adults.

export const APP = {
  title: 'Kroppen och sinnena med Kotten',
  storageKey: 'sinnena',
  roundLength: 5,
};

// ---- Game 1: point to a body part on a child figure (figure.js draws it; the regions are in its units) ----
// zones: circles [x, y, r] in the figure's viewBox (0 0 300 600); a tap inside any of them is right.
export const PARTS = {
  huvud:   { name: 'huvudet',   zones: [[150, 92, 72]],                 level: 1 },
  mage:    { name: 'magen',     zones: [[150, 252, 52]],                level: 1 },
  hand:    { name: 'handen',    zones: [[40, 340, 40], [260, 340, 40]], level: 1 },
  tar:     { name: 'tårna',     zones: [[118, 556, 38], [182, 556, 38]], level: 1 },
  kna:     { name: 'knät',      zones: [[124, 446, 32], [176, 446, 32]], level: 1 },
  axel:    { name: 'axlarna',   zones: [[104, 184, 32], [196, 184, 32]], level: 2 },
  armbage: { name: 'armbågen',  zones: [[64, 262, 32], [236, 262, 32]], level: 2 },
  nasa:    { name: 'näsan',     zones: [[150, 110, 30]],                level: 2 },
};

// ---- Game 2: which sense do you use? ----
export const SENSES = {
  se:    { organ: 'oga',   name: 'ögonen',  alt: 'Ett öga' },
  hora:  { organ: 'ora',   name: 'öronen',  alt: 'Ett öra' },
  lukta: { organ: 'nasa',  name: 'näsan',   alt: 'En näsa' },
  smaka: { organ: 'tunga', name: 'tungan',  alt: 'En mun med tunga' },
  kanna: { organ: 'hand',  name: 'händerna', alt: 'En hand' },
};
export const THINGS = [
  { id: 'regnbage',  sense: 'se',    text: 'Vad använder du för att se regnbågen?', alt: 'En regnbåge' },
  { id: 'fjaril',    sense: 'se',    text: 'Vad använder du för att se fjärilen?', alt: 'En fjäril på en blomma' },
  { id: 'klocka',    sense: 'hora',  text: 'Vad använder du för att höra klockan?', alt: 'En väckarklocka som ringer' },
  { id: 'fagel',     sense: 'hora',  text: 'Vad använder du för att höra fågeln?', alt: 'En fågel som sjunger' },
  { id: 'blomma',    sense: 'lukta', text: 'Vad använder du för att lukta på blomman?', alt: 'En rosa blomma' },
  { id: 'bullar',    sense: 'lukta', text: 'Vad använder du för att känna hur bullarna doftar?', alt: 'Nybakade bullar' },
  { id: 'glass',     sense: 'smaka', text: 'Vad använder du för att smaka på glassen?', alt: 'En glass' },
  { id: 'jordgubbe', sense: 'smaka', text: 'Vad använder du för att smaka på jordgubbarna?', alt: 'Jordgubbar' },
  { id: 'nalle',     sense: 'kanna', text: 'Vad använder du för att känna att nallen är mjuk?', alt: 'En mjuk nalle' },
  { id: 'sno',       sense: 'kanna', text: 'Vad använder du för att känna att snön är kall?', alt: 'Ett barn med snö i vantarna' },
];

// ---- Game 3: what does the body need? ----
export const NEEDS = {
  sova:    { alt: 'En säng – sova' },
  ata:     { alt: 'En tallrik med mat – äta' },
  tvatta:  { alt: 'Händer som tvättas – tvätta' },
  dricka:  { alt: 'Ett glas vatten – dricka' },
  springa: { alt: 'Ett barn som springer – röra sig' },
};
export const STATES = [
  { id: 'trott',    need: 'sova',    text: 'Kroppen är trött. Vad behöver den?', alt: 'Ett trött barn som gäspar' },
  { id: 'hungrig',  need: 'ata',     text: 'Kroppen är hungrig. Vad behöver den?', alt: 'Ett hungrigt barn vid en tom tallrik' },
  { id: 'smutsig',  need: 'tvatta',  text: 'Händerna är smutsiga. Vad behöver de?', alt: 'Ett barn med leriga händer' },
  { id: 'torstig',  need: 'dricka',  text: 'Kroppen är törstig. Vad behöver den?', alt: 'Ett barn i solen som är törstigt' },
  { id: 'stilla',   need: 'springa', text: 'Kroppen har suttit still länge. Vad behöver den?', alt: 'Ett barn som sitter still i soffan' },
];

const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// A round: a list of tasks. Level 1 is easier (fewer parts, two choices), level 2 has more.
export function makeRound(game, level) {
  const n = APP.roundLength;
  if (game === 'kropp') {
    const ids = Object.keys(PARTS).filter((id) => PARTS[id].level <= level);
    // level 2: at least two of the new parts in the round
    let pick = shuffle(ids).slice(0, n);
    if (level >= 2 && pick.filter((id) => PARTS[id].level === 2).length < 2) {
      pick = [...shuffle(ids.filter((id) => PARTS[id].level === 2)).slice(0, 2), ...shuffle(ids.filter((id) => PARTS[id].level === 1)).slice(0, n - 2)];
      pick = shuffle(pick);
    }
    return pick.map((id) => ({
      kind: 'part', part: id, sound: `k-${id}`, praise: `r-${id}`,
      text: `Var är ${PARTS[id].name}? Tryck på ${PARTS[id].name}.`,
    }));
  }
  const choices = level >= 2 ? 3 : 2;
  if (game === 'sinnen') {
    // one thing per sense, in random order
    const senses = shuffle(Object.keys(SENSES));
    return senses.slice(0, n).map((sense) => {
      const thing = shuffle(THINGS.filter((t) => t.sense === sense))[0];
      const others = shuffle(Object.keys(SENSES).filter((s) => s !== sense)).slice(0, choices - 1);
      return {
        kind: 'choice', picture: thing.id, pictureAlt: thing.alt, text: thing.text,
        sound: `s-${thing.id}`, praise: `r-${sense}`, answer: sense,
        options: shuffle([sense, ...others]).map((s) => ({ id: s, img: SENSES[s].organ, alt: SENSES[s].alt })),
      };
    });
  }
  // behov
  return shuffle(STATES).slice(0, n).map((state) => {
    const others = shuffle(Object.keys(NEEDS).filter((x) => x !== state.need)).slice(0, choices - 1);
    return {
      kind: 'choice', picture: state.id, pictureAlt: state.alt, text: state.text,
      sound: `b-${state.id}`, praise: `r-${state.need}`, answer: state.need,
      options: shuffle([state.need, ...others]).map((x) => ({ id: x, img: x, alt: NEEDS[x].alt })),
    };
  });
}
