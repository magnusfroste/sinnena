// The engine, from Skolappar's starter: rounds, feedback, sound, recorded speech, reward and progress
// kept on the device. Extended for this app: three games, a figure to tap on, and pictures that can be
// tapped or dragged. The content is in tasks.js, the figure in figure.js.
import { APP, PARTS, makeRound } from './tasks.js';
import { figureSVG, LOOKS } from './figure.js';

const $ = (id) => document.getElementById(id);
const screens = ['start', 'play', 'done'];
const show = (name) => {
  screens.forEach((s) => { $(s).hidden = s !== name; });
  $('home').hidden = name === 'start';
  $('pips').hidden = name !== 'play';
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// ---- progress, on this device only (no account, nothing leaves the device) ----
const store = {
  read() {
    try { return JSON.parse(localStorage.getItem(APP.storageKey)) || {}; } catch { return {}; }
  },
  write(patch) {
    try { localStorage.setItem(APP.storageKey, JSON.stringify({ ...this.read(), ...patch })); } catch { /* private mode: play without saving */ }
  },
};

// ---- what the maker learns: anonymous counts through skolappar's snippet (kotten.js), if it is loaded ----
const report = (name, value) => window.skolappar?.event(name, value);

// ---- the revision: from skolappar:version and skolappar:updated in <head>, shown on the start screen ----
(() => {
  const meta = (name) => document.querySelector(`meta[name="skolappar:${name}"]`)?.content?.trim();
  const at = $('version');
  if (at && meta('version')) at.textContent = `Version ${meta('version')}${meta('updated') ? ` · uppdaterad ${meta('updated')}` : ''}`;
})();

// ---- sound: small tones made in the browser ----
let soundOn = store.read().sound !== false;
let ctx;
function tone(notes) {
  if (!soundOn) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    let at = ctx.currentTime;
    for (const [hz, seconds] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.12, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + seconds);
      at += seconds * 0.8;
    }
  } catch { /* no sound on this device: the app works without it */ }
}
const sounds = {
  right: () => tone([[660, 0.12], [880, 0.2]]),
  wrong: () => tone([[260, 0.2]]),
  done: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]),
};
function paintSound() {
  $('sound').textContent = soundOn ? '🔊' : '🔇';
  $('sound').setAttribute('aria-pressed', String(soundOn));
  $('sound').setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av');
}

// ---- speech: recorded lines (ljud/<id>.mp3), one audio element reused so a tablet lets it play after
// the first tap. No browser speech: without a file, or with the sound off, nothing is read aloud. ----
const voice = new Audio();
voice.preload = 'auto';
let voiceDone = null;
function speak(id) {
  if (voiceDone) { voiceDone(); voiceDone = null; }
  voice.pause();
  if (!soundOn || !id) return Promise.resolve();
  return new Promise((resolve) => {
    let finished = false;
    const end = () => { if (finished) return; finished = true; clearTimeout(guard); voice.onended = voice.onerror = null; if (voiceDone === end) voiceDone = null; resolve(); };
    const guard = setTimeout(end, 15000);
    voiceDone = end;
    voice.onended = end;
    voice.onerror = end;
    voice.src = `ljud/${id}.mp3`;
    voice.play().catch(end);
  });
}

// ---- Kotten, the coach ----
const coach = (mood) => { $('coach-img').src = `bilder/kotten/${mood}.svg`; };

// ---- a round ----
const games = { kropp: 0, sinnen: 2, behov: 4 }; // level events: kropp 1–2, sinnen 3–4, behov 5–6
let round = null; // { game, level, tasks, index, firstTry, tries, busy, token }

function paintPips() {
  const el = $('pips');
  el.replaceChildren();
  for (let i = 0; i < APP.roundLength; i++) {
    const pip = document.createElement('span');
    pip.className = i < round.index ? 'pip full' : i === round.index ? 'pip now' : 'pip';
    pip.textContent = i < round.index ? '★' : '';
    el.append(pip);
  }
  el.setAttribute('aria-valuenow', String(round.index));
  el.setAttribute('aria-valuemax', String(APP.roundLength));
}

function startGame(game) {
  const levels = store.read().levels || {};
  const level = levels[game] || 1;
  round = { game, level, tasks: makeRound(game, level), index: 0, firstTry: 0, tries: 0, busy: false, token: Symbol('round') };
  show('play');
  $('play').dataset.game = game;
  report('round_start');
  report('level', games[game] + level);
  showTask();
}

function showTask() {
  const task = round.tasks[round.index];
  round.tries = 0;
  round.busy = false;
  coach('vantar');
  $('say').textContent = task.text;
  paintPips();
  const stage = $('stage');
  stage.replaceChildren();
  if (task.kind === 'part') drawFigure(stage, task);
  else drawChoice(stage, task);
  speak(task.sound);
}

// ---- game 1: the figure ----
let lookAt = Math.floor(Math.random() * LOOKS.length);
function drawFigure(stage, task) {
  lookAt = (lookAt + 1) % LOOKS.length;
  const box = document.createElement('div');
  box.className = 'figure-box';
  box.innerHTML = figureSVG(LOOKS[lookAt]);
  stage.append(box);
  const svg = box.querySelector('svg');
  svg.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = svg.createSVGPoint();
    p.x = event.clientX; p.y = event.clientY;
    const at = p.matrixTransform(svg.getScreenCTM().inverse());
    tapFigure(svg, task, at);
  });
}

function mark(svg, x, y, r, right) {
  const marks = svg.querySelector('.marks');
  const ns = 'http://www.w3.org/2000/svg';
  const g = document.createElementNS(ns, 'g');
  g.setAttribute('class', right ? 'mark right' : 'mark wrong');
  const c = document.createElementNS(ns, 'circle');
  c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
  const t = document.createElementNS(ns, 'text');
  t.setAttribute('x', x); t.setAttribute('y', y - r - 6);
  t.textContent = right ? '✓' : '✗';
  g.append(c, t);
  marks.append(g);
  return g;
}

function showParts(svg, task) {
  const marks = svg.querySelector('.marks');
  const ns = 'http://www.w3.org/2000/svg';
  for (const [x, y, r] of PARTS[task.part].zones) {
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('class', 'glow');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
    marks.append(c);
  }
}

async function tapFigure(svg, task, at) {
  if (round.busy) return;
  const zone = PARTS[task.part].zones.find(([x, y, r]) => Math.hypot(at.x - x, at.y - y) <= r);
  if (zone) {
    svg.querySelectorAll('.marks > *').forEach((m) => m.remove());
    mark(svg, zone[0], zone[1], zone[2], true);
    await right(task);
    return;
  }
  // wrong: a soft mark where the child tapped, the figure wiggles, a gentle hint
  const m = mark(svg, at.x, at.y, 22, false);
  setTimeout(() => m.remove(), 1600);
  svg.parentElement.classList.remove('wiggle'); void svg.parentElement.offsetWidth; svg.parentElement.classList.add('wiggle');
  await wrong(task, () => showParts(svg, task));
}

// ---- games 2 and 3: a picture and two or three answers to tap, or to drag onto the picture ----
function drawChoice(stage, task) {
  const pic = document.createElement('div');
  pic.className = 'thing';
  pic.innerHTML = `<img src="bilder/${task.picture}.svg" alt="${task.pictureAlt}">`;
  const row = document.createElement('div');
  row.className = `options n${task.options.length}`;
  for (const option of task.options) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'option';
    b.dataset.id = option.id;
    b.setAttribute('aria-label', option.alt);
    b.innerHTML = `<img src="bilder/${option.img}.svg" alt="" draggable="false"><span class="sign" aria-hidden="true"></span>`;
    dragOrTap(b, pic, () => pickOption(b, task));
    row.append(b);
  }
  stage.append(pic, row);
}

// A tap chooses; a drag that ends on the picture chooses too. Pointer events: finger, pen and mouse.
function dragOrTap(button, target, choose) {
  let start = null, ghost = null;
  button.addEventListener('pointerdown', (e) => {
    if (button.disabled || round.busy) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    try { button.setPointerCapture(e.pointerId); } catch { /* fine */ }
  });
  button.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!ghost && Math.hypot(dx, dy) > 12) {
      const r = button.getBoundingClientRect();
      ghost = button.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.removeAttribute('aria-label');
      Object.assign(ghost.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });
      document.body.append(ghost);
      button.classList.add('lifted');
    }
    if (ghost) {
      ghost.style.transform = `translate(${dx}px, ${dy}px)`;
      const t = target.getBoundingClientRect();
      target.classList.toggle('over', e.clientX > t.left && e.clientX < t.right && e.clientY > t.top && e.clientY < t.bottom);
    }
  });
  const end = (e, cancelled) => {
    if (!start || e.pointerId !== start.id) return;
    const wasDrag = !!ghost;
    ghost?.remove(); ghost = null; start = null;
    button.classList.remove('lifted');
    const over = target.classList.contains('over');
    target.classList.remove('over');
    if (cancelled) return;
    if (!wasDrag || over) choose();
  };
  button.addEventListener('pointerup', (e) => end(e, false));
  button.addEventListener('pointercancel', (e) => end(e, true));
  // the keyboard: Enter or space gives a click with no pointer before it
  button.addEventListener('click', (e) => { if (e.detail === 0 && !button.disabled && !round.busy) choose(); });
}

async function pickOption(button, task) {
  if (round.busy || button.disabled) return;
  if (button.dataset.id === task.answer) {
    button.classList.add('right');
    button.querySelector('.sign').textContent = '✓';
    $('stage').querySelector('.thing').classList.add('happy');
    for (const b of $('stage').querySelectorAll('.option')) b.disabled = true;
    await right(task);
    return;
  }
  button.disabled = true;
  button.classList.add('wrong');
  button.querySelector('.sign').textContent = '✗';
  await wrong(task, () => $('stage').querySelector(`.option[data-id="${task.answer}"]`)?.classList.add('glow'));
}

// ---- right and wrong, for every game ----
async function right(task) {
  round.busy = true;
  const token = round.token;
  if (round.tries === 0) round.firstTry += 1;
  coach('godkand');
  sounds.right();
  await wait(250);
  await speak(task.praise);
  if (round?.token !== token) return;
  await wait(task.kind === 'part' ? (soundOn ? 2200 : 2600) : (soundOn ? 700 : 1600));
  if (round?.token !== token) return;
  round.index += 1;
  if (round.index >= APP.roundLength) finish();
  else showTask();
}

async function wrong(task, reveal) {
  round.tries += 1;
  report('hint');
  sounds.wrong();
  if (round.tries >= 2) {
    // after two tries Kotten shows the answer; the child taps it to go on
    coach('granskar');
    reveal();
    await speak('visa');
    return;
  }
  coach('forsok');
  await speak('nastan');
  if (round && !round.busy && round.tries === 1) coach('vantar');
}

// ---- the end of a round: a celebration and "en gång till?" ----
function finish() {
  const { game, level, firstTry } = round;
  const saved = store.read();
  const levels = { ...(saved.levels || {}) };
  const rounds = { ...(saved.rounds || {}) };
  rounds[game] = (rounds[game] || 0) + 1;
  // the next round is a little harder when this one went well, easier when it was hard
  if (firstTry >= APP.roundLength - 1 && level < 2) levels[game] = 2;
  else if (firstTry <= 2 && level > 1) levels[game] = 1;
  store.write({ levels, rounds });
  report('round_done', Math.round((firstTry / APP.roundLength) * 100));
  round.token = Symbol('done');
  round.index = APP.roundLength;
  paintPips();
  $('result').textContent = '★'.repeat(APP.roundLength);
  const burst = $('burst');
  burst.replaceChildren();
  ['⭐', '🎉', '✨', '🌟', '🎈', '⭐', '✨', '🎉', '🌟', '🎈'].forEach((symbol, i, all) => {
    const span = document.createElement('span');
    const angle = (i / all.length) * Math.PI * 2;
    span.textContent = symbol;
    span.style.setProperty('--dx', `${Math.cos(angle) * 3.4}em`);
    span.style.setProperty('--dy', `${Math.sin(angle) * 3.4}em`);
    burst.append(span);
  });
  show('done');
  sounds.done();
  setTimeout(() => speak('klar'), 500);
}

function paintStart() {
  const rounds = store.read().rounds || {};
  for (const el of document.querySelectorAll('[data-stars]')) {
    const n = Math.min(rounds[el.dataset.stars] || 0, 5);
    el.textContent = n ? '⭐'.repeat(n) : '';
  }
}

function goHome() {
  round = null;
  speak(null);
  paintStart();
  show('start');
}

// ---- wiring ----
document.title = APP.title;
$('pic-kropp').innerHTML = figureSVG(LOOKS[1]);
paintSound();
paintStart();
for (const b of document.querySelectorAll('.game')) b.addEventListener('click', () => startGame(b.dataset.game));
$('hello').addEventListener('click', () => speak('hej'));
$('repeat').addEventListener('click', () => { if (round && round.index < APP.roundLength) speak(round.tasks[round.index].sound); });
$('again').addEventListener('click', () => startGame(round.game));
$('others').addEventListener('click', () => { goHome(); speak('hej'); });
$('home').addEventListener('click', goHome);
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.write({ sound: soundOn });
  if (!soundOn) { speak(null); report('sound_off'); }
  paintSound();
});
