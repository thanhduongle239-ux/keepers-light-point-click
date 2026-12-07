// The Keeper's Light — game logic.
// One room, one keeper, one lamp: pick up the lantern and the oil can, oil
// the great lamp's wick, then bring it a flame. Light the lamp before the
// storm and the ships find the shore.
import { SoundEngine } from './audio.js';

const $ = (id) => document.getElementById(id);
const scene = $('scene');
const lineEl = $('line');
const speakerEl = $('speaker');
const statusEl = $('status');

const sound = new SoundEngine();

const state = {
  started: false,
  lantern: false, // brass lantern in the pack
  oil: false, // oil can in the pack
  selected: null, // 'lantern' | 'oil' | null
  lampOiled: false,
  lampLit: false,
  clicks: 0,
  miraIndex: 0,
  begunAt: 0,
  wonAt: 0,
};

// Small inline art for the inventory slots (drawn here, in code).
const SLOT_ART = {
  lantern:
    '<svg class="slot-art" viewBox="0 0 40 40" aria-hidden="true">' +
    '<rect x="14" y="6" width="12" height="5" rx="2" fill="#3a2f22"/>' +
    '<rect x="11" y="11" width="18" height="24" rx="4" fill="#e8c268"/>' +
    '<rect x="14" y="15" width="12" height="16" rx="3" fill="#ffdf8a"/>' +
    '<ellipse cx="20" cy="23" rx="3" ry="5" fill="#ff9d2e"/></svg>',
  oil:
    '<svg class="slot-art" viewBox="0 0 40 40" aria-hidden="true">' +
    '<path d="M10 16 h20 v12 a5 5 0 0 1 -5 5 h-10 a5 5 0 0 1 -5 -5 Z" fill="#b0893c"/>' +
    '<rect x="14" y="10" width="12" height="7" rx="2" fill="#8a6a2f"/>' +
    '<path d="M30 18 L37 12 L37 18 Z" fill="#8a6a2f"/>' +
    '<text x="20" y="27" text-anchor="middle" font-size="7" fill="#f4e3c2">OIL</text></svg>',
};

const LINES = {
  intro: ['MIRA', 'The storm is coming, and the great lamp is dark. If it stays dark tonight, the ships won\'t find the shore.'],
  lantern: ['MIRA', 'A trusty brass lantern. Its flame is small, but it is mine.'],
  oil: ['MIRA', 'Whale oil, thick and gold. The great lamp drinks this.'],
  lampDark: ['MIRA', 'The great lamp is dark. Its wick is dry as old rope — it needs oil first.'],
  lampOiled: ['MIRA', 'The wick drinks the oil. Now it needs a flame.'],
  lampFlameDry: ['MIRA', 'This little flame can\'t catch a dry wick. Oil first.'],
  lampAlreadyOiled: ['MIRA', 'The wick is already drinking oil. It needs a flame now.'],
  lampLit: ['MIRA', 'There she is — the beam is lit! Hold her steady, keeper.'],
  window: ['MIRA', 'The sea is already black out there. Somewhere beyond the rain, the ships are waiting for our light.'],
  cat: ['BRINE', 'The cat purrs like a small engine and goes back to sleep.'],
  oilOnMira: ['MIRA', 'Careful — this coat is the only dry thing I own.'],
  oilOnCat: ['BRINE', 'The cat opens one eye. That is a no.'],
  lanternOnCat: ['BRINE', 'The cat bats at the warm glass, then thinks better of it.'],
  lanternOnMira: ['MIRA', 'I\'m the keeper, not the lamp. The great lamp is the big brass one.'],
  oilOnWindow: ['MIRA', 'Oil won\'t calm that sea. The lamp will.'],
  lanternOnWindow: ['MIRA', 'My little lantern against that storm? The great lamp is the one that reaches.'],
};

const MIRA_HINTS = {
  start: [
    'Start with what\'s on the bench and the shelf — a keeper uses what the room gives her.',
    'The lantern on the workbench still burns. The shelf holds something thick and gold.',
    'Click the brass lantern, then the oil can. The great lamp will tell you the rest.',
  ],
  lanternOnly: [
    'A flame is no good without something to feed it. Check the shelf.',
    'The oil can is up on the shelf, next to the jars.',
  ],
  oilOnly: [
    'Oil with no flame is just a puddle. The lantern on the bench still burns.',
    'Bring the lantern back — the lamp needs oil AND flame.',
  ],
  both: [
    'Oil in the lamp, flame from the lantern. In that order.',
    'Pick the oil can in your pack, then click the great lamp.',
  ],
  oiled: [
    'The wick is ready. Bring it a flame.',
    'Pick the lantern in your pack, then click the great lamp.',
  ],
};

export function say(speaker, text) {
  speakerEl.textContent = speaker;
  lineEl.textContent = text;
  statusEl.textContent = `${speaker}: ${text}`;
}

function hintKey() {
  if (state.lampOiled) return 'oiled';
  if (state.lantern && state.oil) return 'both';
  if (state.lantern) return 'lanternOnly';
  if (state.oil) return 'oilOnly';
  return 'start';
}

function miraSpeaks() {
  const hints = MIRA_HINTS[hintKey()];
  const text = hints[state.miraIndex % hints.length];
  state.miraIndex += 1;
  say('MIRA', text);
}

function refreshSlots() {
  for (const item of ['lantern', 'oil']) {
    const slot = $(item === 'lantern' ? 'slot-1' : 'slot-2');
    const has = state[item];
    slot.classList.toggle('filled', has);
    slot.classList.toggle('selected', state.selected === item);
    slot.setAttribute('aria-pressed', state.selected === item ? 'true' : 'false');
    slot.setAttribute(
      'aria-label',
      `Inventory slot ${item === 'lantern' ? 1 : 2}: ${has ? (item === 'lantern' ? 'brass lantern' : 'oil can') : 'empty'}`,
    );
    const empty = slot.querySelector('.slot-empty');
    if (has) {
      if (empty) empty.remove();
      if (!slot.querySelector('.slot-art')) slot.insertAdjacentHTML('beforeend', SLOT_ART[item]);
    } else {
      slot.querySelector('.slot-art')?.remove();
      if (!empty) slot.insertAdjacentHTML('beforeend', '<span class="slot-empty">—</span>');
    }
  }
  refreshHint();
}

/** The pack hint always names the next job, so a new player is never lost. */
function refreshHint() {
  const hint = $('inv-hint');
  if (!hint) return;
  if (state.lampLit) hint.textContent = 'The lamp is lit — the ships will find the shore.';
  else if (state.lampOiled) hint.textContent = 'The wick is oiled. Select the lantern, then click the great lamp.';
  else if (state.lantern && state.oil) hint.textContent = 'Select the oil can, then click the great lamp.';
  else if (state.lantern) hint.textContent = 'The shelf holds something thick and gold.';
  else if (state.oil) hint.textContent = 'The lantern on the workbench still burns.';
  else hint.textContent = 'Click an object, then click where to use it.';
}

function pickUp(item) {
  if (state[item]) return;
  state[item] = true;
  scene.classList.add(item === 'lantern' ? 'has-lantern' : 'has-oil');
  sound.pickup();
  refreshSlots();
  const [speaker, text] = LINES[item];
  say(speaker, text);
}

function selectItem(item) {
  if (!state[item]) return;
  state.selected = state.selected === item ? null : item;
  sound.click();
  refreshSlots();
  if (state.selected) {
    say('MIRA', state.selected === 'lantern'
      ? 'The lantern is in my hand. Where shall its flame go?'
      : 'The oil can is in my hand. Where shall I pour?');
  }
}

function deselect() {
  state.selected = null;
  refreshSlots();
}

function lightTheLamp() {
  state.lampLit = true;
  state.wonAt = Date.now();
  scene.classList.add('lit');
  sound.ignite();
  refreshHint();
  setTimeout(() => sound.win(), 700);
  const [speaker, text] = LINES.lampLit;
  say(speaker, text);
  setTimeout(showWin, 1700);
}

function showWin() {
  const seconds = Math.max(1, Math.round((state.wonAt - state.begunAt) / 1000));
  $('win-stats').textContent = `The watch took ${seconds} seconds and ${state.clicks} clicks.`;
  $('win').hidden = false;
  $('again').focus();
}

function useSelectedOn(target) {
  const item = state.selected;
  if (target === 'lamp') {
    if (item === 'oil') {
      if (state.lampOiled) {
        say(...LINES.lampAlreadyOiled);
        sound.error();
      } else {
        state.lampOiled = true;
        state.oil = false;
        scene.classList.add('oiled');
        sound.pour();
        refreshSlots();
        deselect();
        say(...LINES.lampOiled);
      }
      return;
    }
    if (item === 'lantern') {
      if (state.lampLit) return;
      if (!state.lampOiled) {
        say(...LINES.lampFlameDry);
        sound.error();
      } else {
        deselect();
        lightTheLamp();
      }
      return;
    }
    // Nothing selected: examine the lamp.
    say(...(state.lampOiled ? LINES.lampAlreadyOiled : LINES.lampDark));
    sound.click();
    return;
  }
  if (target === 'mira') {
    if (item === 'oil') say(...LINES.oilOnMira);
    else if (item === 'lantern') say(...LINES.lanternOnMira);
    else miraSpeaks();
    sound.click();
    return;
  }
  if (target === 'cat') {
    if (item === 'oil') say(...LINES.oilOnCat);
    else if (item === 'lantern') say(...LINES.lanternOnCat);
    else { say(...LINES.cat); sound.purr(); }
    return;
  }
  if (target === 'window') {
    if (item === 'oil') say(...LINES.oilOnWindow);
    else if (item === 'lantern') say(...LINES.lanternOnWindow);
    else say(...LINES.window);
    sound.click();
  }
}

export function activateHotspot(id) {
  if (!state.started || state.lampLit) return;
  state.clicks += 1;
  if (id === 'lantern') {
    if (!state.lantern) pickUp('lantern');
    return;
  }
  if (id === 'oil') {
    if (!state.oil) pickUp('oil');
    return;
  }
  useSelectedOn(id);
}

function beginGame() {
  state.started = true;
  state.begunAt = Date.now();
  $('title').hidden = true;
  sound.ensure();
  sound.pickup();
  say(...LINES.intro);
  $('lantern').focus();
}

function restart() {
  Object.assign(state, {
    started: true, lantern: false, oil: false, selected: null,
    lampOiled: false, lampLit: false, clicks: 0, miraIndex: 0, begunAt: Date.now(), wonAt: 0,
  });
  scene.classList.remove('has-lantern', 'has-oil', 'oiled', 'lit');
  $('win').hidden = true;
  $('title').hidden = true;
  refreshSlots();
  say(...LINES.intro);
}

// ---- wiring ----
document.querySelectorAll('.hotspot').forEach((el) => {
  const id = el.getAttribute('data-hotspot');
  el.addEventListener('click', () => activateHotspot(id));
  el.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateHotspot(id);
    }
  });
});

$('slot-1').addEventListener('click', () => selectItem('lantern'));
$('slot-2').addEventListener('click', () => selectItem('oil'));
$('begin').addEventListener('click', beginGame);
$('again').addEventListener('click', restart);
$('mute').addEventListener('click', () => {
  sound.setMuted(!sound.muted);
  $('mute').classList.toggle('muted', sound.muted);
  $('mute').setAttribute('aria-label', sound.muted ? 'Unmute sounds' : 'Mute sounds');
});

document.addEventListener('keydown', (event) => {
  if (event.key === '1') selectItem('lantern');
  else if (event.key === '2') selectItem('oil');
  else if (event.key === 'Escape') deselect();
  else if (event.key === 'm' || event.key === 'M') $('mute').click();
  else if ((event.key === 'r' || event.key === 'R') && state.lampLit) restart();
});

// ---- deterministic states for real screenshots (?shot=title|scene|lit|win) ----
function applyShotState() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot || shot === 'title') return; // title screen is the default
  state.started = true;
  state.begunAt = Date.now() - 45000;
  state.clicks = 7;
  $('title').hidden = true;
  if (shot === 'scene' || shot === 'lit' || shot === 'win') {
    state.lantern = true;
    state.oil = true;
    scene.classList.add('has-lantern', 'has-oil');
    refreshSlots();
    say('MIRA', 'The great lamp is dark. Its wick is dry as old rope — it needs oil first.');
  }
  if (shot === 'lit' || shot === 'win') {
    state.lampOiled = true;
    state.lampLit = true;
    state.oil = false;
    scene.classList.add('oiled', 'lit');
    refreshSlots();
    say('MIRA', 'There she is — the beam is lit! Hold her steady, keeper.');
  }
  if (shot === 'win') {
    state.wonAt = Date.now();
    $('win-stats').textContent = 'The watch took 45 seconds and 7 clicks.';
    $('win').hidden = false;
  }
  refreshHint();
}

refreshSlots();
applyShotState();

// A small handle for automated play-testing; harmless in play.
window.__keeper = { state, activateHotspot, selectItem, beginGame, restart, say };
