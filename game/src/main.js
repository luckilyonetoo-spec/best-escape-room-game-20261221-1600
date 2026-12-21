import { roomSvg, ITEM_ART, ITEM_INFO } from './scene.js';
import { sfx, toggleMute } from './audio.js';

const $ = (id) => document.getElementById(id);
const SAFE_CODE = [1, 1, 4, 7];       // the hour the house fell silent: 11:47
const KEYPAD_CODE = '0425';           // Mara's day: April 25, circled on the calendar

const freshState = () => ({
  started: false,
  plantKeyTaken: false,
  drawerOpen: false,
  paintingOpen: false,
  safeOpen: false,
  keypadPowered: false,
  boltOpen: false,
  chainOff: false,
  clockOpen: false,
  doorOpen: false,
  inventory: [],
  hintsUsed: 0,
  clicks: 0,
  startAt: 0,
  frozenTime: null,
});
let st = freshState();
let freshItem = null;

const HOTSPOTS = [
  { id: 'window', label: 'Window — snowless, moonlit, locked', box: [4, 8, 19, 50] },
  { id: 'bookshelf', label: 'Bookshelf', box: [24.5, 13, 15, 60] },
  { id: 'calendar', label: 'Calendar', box: [39.8, 15, 6.2, 21] },
  { id: 'painting', label: 'Painting of an orchard', box: [47.5, 12, 14.5, 30] },
  { id: 'clock', label: 'Grandfather clock', box: [64, 11, 8, 68] },
  { id: 'fusebox', label: 'Fuse box', box: [72.5, 19, 4.6, 13] },
  { id: 'keypad', label: 'Door keypad', box: [72.4, 36, 4.8, 16.5] },
  { id: 'door', label: 'The door — three locks', box: [78, 12, 17, 68] },
  { id: 'plant', label: 'Potted fig', box: [3.5, 58, 13, 34] },
  { id: 'lamp', label: 'Desk lamp', box: [15.5, 50, 9.5, 19] },
  { id: 'papers', label: 'Papers and globe', box: [23, 59, 26, 12] },
  { id: 'drawer', label: 'Desk drawer', box: [30.5, 74, 14.5, 15] },
  { id: 'cat', label: 'The cat, asleep', box: [52, 84, 13, 11] },
];

function locksOpened() {
  return (st.safeOpen ? 1 : 0) + (st.boltOpen ? 1 : 0) + (st.chainOff ? 1 : 0);
}

function render() {
  $('scene').innerHTML = roomSvg(st);
  $('locks').textContent = `${locksOpened()} / 3`;
  const inv = $('inventory');
  inv.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const item = st.inventory[i];
    const slot = document.createElement(item ? 'button' : 'div');
    slot.className = 'inv-slot' + (item ? '' : ' empty') + (item === freshItem ? ' fresh' : '');
    if (item) {
      slot.innerHTML = ITEM_ART[item];
      slot.title = ITEM_INFO[item].name;
      slot.setAttribute('aria-label', ITEM_INFO[item].name);
      slot.addEventListener('click', () => examineItem(item));
    }
    inv.appendChild(slot);
  }
  freshItem = null;
}

function say(text) { $('message').textContent = text; }
function toast(text) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
}
function give(item) {
  if (!st.inventory.includes(item)) st.inventory.push(item);
  freshItem = item;
  sfx.pickup();
  toast(`Found: ${ITEM_INFO[item].name}`);
  render();
}
const has = (item) => st.inventory.includes(item);

function openPopup(html) {
  $('popup').innerHTML = html;
  $('popup-backdrop').hidden = false;
}
function closePopup() { $('popup-backdrop').hidden = true; }
$('popup-backdrop').addEventListener('click', (e) => { if (e.target === e.currentTarget) closePopup(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopup(); });

function examineItem(item) {
  sfx.examine();
  if (item === 'note') return showNote();
  const info = ITEM_INFO[item];
  openPopup(`<h3>${info.name}</h3><div style="width:84px;margin:6px auto">${ITEM_ART[item]}</div>
    <p>${info.text}</p><button class="popup-close" type="button">Put it back</button>`);
  wireClose();
}
function wireClose() {
  $('popup').querySelector('.popup-close').addEventListener('click', () => { sfx.click(); closePopup(); });
}
function showNote() {
  openPopup(`<h3>A note in Tomas's hand</h3>
    <div class="note-paper">“The hour the house fell silent keeps my savings.<br>
    Mara's day keeps the door.<br>
    Forgive the locks — I had my reasons. — T.”</div>
    <button class="popup-close" type="button">Fold it away</button>`);
  wireClose();
}
function showCalendar() {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<span class="dow">${d}</span>`).join('');
  let cells = '<span></span><span></span><span></span>';
  for (let d = 1; d <= 30; d++) cells += `<span class="${d === 25 ? 'circled' : ''}">${d}</span>`;
  openPopup(`<h3>April</h3><div class="calendar-grid">${days}${cells}</div>
    <p class="clue">One date is circled in red, twice, hard enough to tear the paper: the 25th.
    Under it, in pencil: “Mara — orchard in bloom.”</p>
    <button class="popup-close" type="button">Step back</button>`);
  wireClose();
}
function showClock() {
  openPopup(`<h3>The grandfather clock</h3>
    <p>The pendulum still swings, but the hands have not moved in years:
    <b>eleven forty-seven</b>. Below the weights is a small compartment door
    with a square socket — exactly crank-shaped.</p>
    <button class="popup-close" type="button">Step back</button>`);
  wireClose();
}

function showSafe(dials = [0, 0, 0, 0]) {
  const draw = () => {
    openPopup(`<h3>Wall safe — four dials</h3>
      <p class="clue">“The hour the house fell silent keeps my savings.”</p>
      <div class="dials">${dials.map((d, i) => `
        <div class="dial">
          <button type="button" data-dial="${i}" data-dir="1" aria-label="Dial ${i + 1} up">▲</button>
          <div class="dial-face">${d}</div>
          <button type="button" data-dial="${i}" data-dir="-1" aria-label="Dial ${i + 1} down">▼</button>
        </div>`).join('')}
      </div>
      <button class="popup-close" type="button">Step back</button>`);
    wireClose();
    $('popup').querySelectorAll('[data-dial]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.dial);
        dials[i] = (dials[i] + Number(btn.dataset.dir) + 10) % 10;
        sfx.dial();
        if (dials.every((d, j) => d === SAFE_CODE[j])) {
          st.safeOpen = true;
          closePopup();
          sfx.unlock();
          give('fuse');
          say('The safe sighs open. Inside, on a bed of old receipts: a glass fuse, still whole. Nothing else — Tomas kept his savings elsewhere, or spent them on locks.');
          render();
        } else draw();
      });
    });
  };
  draw();
}

function showKeypad(entry = '') {
  const draw = (error = false) => {
    openPopup(`<h3>Door keypad</h3>
      <p class="clue">“Mara's day keeps the door.” Four digits.</p>
      <div class="keypad-display${error ? ' error' : ''}">${(entry + '····').slice(0, 4)}</div>
      <div class="keypad-grid">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}
        <button type="button" data-key="C">C</button>
        <button type="button" data-key="0">0</button>
        <button type="button" data-key="⌫">⌫</button>
      </div>
      <button class="popup-close" type="button">Step back</button>`);
    wireClose();
    $('popup').querySelectorAll('[data-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.key;
        if (k === 'C') entry = '';
        else if (k === '⌫') entry = entry.slice(0, -1);
        else if (entry.length < 4) { entry += k; sfx.beep(Number(k)); }
        if (entry.length === 4) {
          if (entry === KEYPAD_CODE) {
            st.boltOpen = true;
            closePopup();
            sfx.power();
            setTimeout(() => sfx.unlock(), 260);
            toast('Electronic bolt released');
            say('Four soft beeps, then a heavy clunk from inside the door. The bolt light turns green. One lock left: the chain and its iron padlock.');
            render();
            return;
          }
          sfx.error();
          $('popup').classList.add('shake');
          setTimeout(() => { entry = ''; draw(true); }, 420);
          draw(true);
          return;
        }
        draw();
      });
    });
  };
  draw();
}

const ACTIONS = {
  window() {
    sfx.examine();
    say('Moonlight, rooftops, and a window latched from the outside. Tomas thought of everything except leaving a note on the door. Well — almost everything.');
  },
  bookshelf() {
    sfx.examine();
    say('Horology, orchard-keeping, three volumes on escapements, and a shelf of Mara\'s poetry with the corners folded down. Nothing hollow, nothing hidden — you check twice.');
  },
  calendar() { sfx.examine(); showCalendar(); },
  lamp() {
    sfx.click();
    say('The lamp burns steady and warm. Whatever else Tomas planned, he did not plan to leave you in the dark.');
  },
  papers() {
    sfx.examine();
    say('Gear sketches, a cold cup of tea, and a globe stopped with the orchard country facing you. The papers are all clockwork — no codes, no keys.');
  },
  cat() {
    sfx.purr();
    say('The cat opens one eye, decides you are not Tomas and not dinner, and goes back to sleep. She has seen this room locked before.');
  },
  plant() {
    if (st.plantKeyTaken) { sfx.examine(); return say('Just soil and fig leaves now. The cat has been using it as a second bed.'); }
    st.plantKeyTaken = true;
    give('brass-key');
    say('Something glints in the soil. A small brass key, buried shallow — Tomas\'s idea of a spare, or a test. Either way, it is yours now.');
    render();
  },
  drawer() {
    if (st.drawerOpen) { sfx.examine(); return say('The drawer holds pencil stubs, gear oil, and the smell of cedar. You already took what mattered.'); }
    if (!has('brass-key')) {
      sfx.locked();
      return say('Locked. The keyhole is small and brass-rimmed. Somewhere in this room is a small brass key — Tomas would keep it close, and a little bit hidden.');
    }
    st.drawerOpen = true;
    sfx.unlock();
    give('note');
    setTimeout(() => give('crank'), 350);
    say('The brass key turns like it was oiled yesterday. In the drawer: a winding crank, and a note in Tomas\'s hurried hand. The note explains the locks — read it in your satchel.');
    render();
  },
  painting() {
    if (!st.paintingOpen) {
      st.paintingOpen = true;
      sfx.slide();
      say('The orchard swings aside on a hidden hinge. Behind it: a wall safe with four number dials. Tomas painted the clue and hung it over the lock.');
      render();
      return;
    }
    if (st.safeOpen) { sfx.examine(); return say('The safe stands open and empty but for old receipts. The orchard painting watches you, unbothered.'); }
    sfx.examine();
    showSafe();
  },
  clock() {
    if (st.clockOpen) { sfx.examine(); return say('The compartment is empty. The pendulum keeps its own counsel, swinging at a time that stopped years ago.'); }
    if (!has('crank')) { sfx.examine(); return showClock(); }
    st.clockOpen = true;
    sfx.unlock();
    give('iron-key');
    say('The crank seats into the square socket and turns with a ratcheting purr. The compartment clicks open: a heavy iron key on a ribbon. The padlock kind.');
    render();
  },
  fusebox() {
    if (st.keypadPowered) { sfx.examine(); return say('The new fuse glows faintly and the keypad hums. Power, at last, is not the problem.'); }
    if (!has('fuse')) {
      sfx.locked();
      return say('The fuse box is empty — the old fuse is gone entirely, not blown. No fuse, no keypad, no bolt. Tomas hid the spare somewhere with a lock of its own.');
    }
    st.keypadPowered = true;
    sfx.power();
    toast('Keypad powered');
    say('The fuse seats with a click. Across the room the keypad wakes, blinking amber, waiting for four digits. “Mara\'s day keeps the door.”');
    render();
  },
  keypad() {
    if (st.boltOpen) { sfx.examine(); return say('The keypad glows green and content. The bolt is open; the chain is the last of it.'); }
    if (!st.keypadPowered) {
      sfx.locked();
      return say('Dead. The little screen shows nothing at all. The fuse box beside the door is empty — the keypad needs power before it needs a code.');
    }
    sfx.examine();
    showKeypad();
  },
  door() {
    if (st.doorOpen) return;
    if (!st.chainOff && has('iron-key')) {
      st.chainOff = true;
      sfx.unlock();
      setTimeout(() => sfx.slide(), 200);
      say(st.boltOpen
        ? 'The iron key turns, the padlock drops, and the chain slithers to the floor. Every lock is open. The door is yours — pull it.'
        : 'The iron key turns and the chain slithers to the floor. But the electronic bolt still holds — its light glows amber over the door. The keypad wants four digits.');
      render();
      return;
    }
    if (st.chainOff && st.boltOpen) return win();
    sfx.locked();
    const missing = [];
    if (!st.chainOff) missing.push('a chain with an iron padlock');
    if (!st.boltOpen) missing.push(st.keypadPowered ? 'the electronic bolt (keypad lit, waiting)' : 'the electronic bolt (keypad dead — no power)');
    say(`The door does not move. Still holding: ${missing.join(' and ')}. Everything you need is in this room.`);
  },
};

function win() {
  st.doorOpen = true;
  sfx.creak();
  setTimeout(() => sfx.chime(), 500);
  say('The door swings wide. Cold hallway air, lamplight, and the whole house ticking again.');
  render();
  const secs = Math.floor((Date.now() - st.startAt) / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  $('win-stats').innerHTML = `
    <div class="stat"><b>${mm}:${ss}</b><span>TIME</span></div>
    <div class="stat"><b>${st.clicks}</b><span>CLICKS</span></div>
    <div class="stat"><b>${st.hintsUsed}</b><span>HINTS</span></div>
    <div class="stat"><b>3 / 3</b><span>LOCKS</span></div>`;
  setTimeout(() => { $('win-screen').hidden = false; }, 1100);
}

const HINTS = [
  [() => !st.plantKeyTaken, 'Something in this room glints. Check the things that are alive — Tomas hid his spare where it would be watered.'],
  [() => !st.drawerOpen, 'The small brass key fits the desk drawer. Tomas left you a note and a tool in there.'],
  [() => !st.paintingOpen, 'Paintings in studies are rarely just paintings. Give the orchard a push.'],
  [() => !st.safeOpen, '“The hour the house fell silent.” Look at the grandfather clock — its hands stopped at a very specific time. Four dials, four digits.'],
  [() => !st.keypadPowered, 'You have a fuse and the keypad has none. The fuse box is on the wall beside the door.'],
  [() => !st.boltOpen, '“Mara\'s day keeps the door.” The calendar has one date circled hard enough to tear. Month, then day.'],
  [() => !st.clockOpen, 'The crank fits a square socket. The grandfather clock has one, below the weights.'],
  [() => !st.chainOff, 'The heavy iron key was made for that padlock. Click the door.'],
  [() => true, 'Every lock is open. Pull the door.'],
];

function buildHotspots() {
  const layer = $('hotspots');
  layer.innerHTML = '';
  for (const spot of HOTSPOTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.spot = spot.id;
    btn.setAttribute('aria-label', spot.label);
    const [x, y, w, h] = spot.box;
    btn.style.left = `${x}%`; btn.style.top = `${y}%`;
    btn.style.width = `${w}%`; btn.style.height = `${h}%`;
    btn.addEventListener('mouseenter', () => {
      const tip = $('tooltip');
      tip.textContent = spot.label;
      tip.style.left = `${x + w / 2}%`;
      tip.style.top = `${y}%`;
      tip.hidden = false;
    });
    btn.addEventListener('mouseleave', () => { $('tooltip').hidden = true; });
    btn.addEventListener('click', () => {
      if (!st.started || st.doorOpen) return;
      st.clicks++;
      ACTIONS[spot.id]();
    });
    layer.appendChild(btn);
  }
}

function tickTimer() {
  if (!st.started) return;
  const secs = st.frozenTime ?? Math.floor((Date.now() - st.startAt) / 1000);
  $('timer').textContent =
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
}
setInterval(tickTimer, 500);

function start() {
  st.started = true;
  st.startAt = Date.now();
  $('title-screen').style.display = 'none';
  $('win-screen').hidden = true;
  say('The door clicks shut behind you. Three locks, one room, and a cat who has seen it all before. Start with whatever glints.');
  sfx.click();
  render();
}
function restart() {
  st = freshState();
  $('timer').textContent = '00:00';
  $('hint-count').textContent = '';
  start();
}

$('start-btn').addEventListener('click', start);
$('again-btn').addEventListener('click', restart);
$('restart-btn').addEventListener('click', restart);
$('sound-btn').addEventListener('click', (e) => {
  e.currentTarget.textContent = toggleMute() ? '✕' : '♪';
});
$('hint-btn').addEventListener('click', () => {
  if (!st.started) return;
  const hint = HINTS.find(([when]) => when());
  st.hintsUsed++;
  $('hint-count').textContent = `(${st.hintsUsed})`;
  sfx.examine();
  say(`Hint: ${hint[1]}`);
});

// Deterministic staging for screenshots: ?shot=1..4
function stageShot(n) {
  st.started = true;
  st.startAt = Date.now();
  $('title-screen').style.display = 'none';
  if (n === 1) {
    Object.assign(st, { plantKeyTaken: true, drawerOpen: true, paintingOpen: true, safeOpen: true, keypadPowered: true, frozenTime: 192, clicks: 23 });
    st.inventory = ['note', 'crank', 'fuse'];
    say('The safe sighs open and the keypad wakes, blinking amber. One bolt, one chain — and the clock is keeping something for you.');
  } else if (n === 2) {
    Object.assign(st, { plantKeyTaken: true, drawerOpen: true, paintingOpen: true, safeOpen: true, keypadPowered: true, frozenTime: 254, clicks: 31 });
    st.inventory = ['note', 'crank', 'iron-key'];
    st.clockOpen = true;
    say('“Mara\'s day keeps the door.” April the twenty-fifth, circled twice in red.');
    render();
    showKeypad('04');
    return;
  } else if (n === 3) {
    Object.assign(st, { plantKeyTaken: true, drawerOpen: true, paintingOpen: true, frozenTime: 108, clicks: 14 });
    st.inventory = ['note', 'crank'];
    say('Behind the orchard: a wall safe with four dials. The clock stopped at eleven forty-seven.');
    render();
    showSafe([1, 1, 4, 7]);
    return;
  } else if (n === 4) {
    Object.assign(st, {
      plantKeyTaken: true, drawerOpen: true, paintingOpen: true, safeOpen: true,
      keypadPowered: true, boltOpen: true, chainOff: true, clockOpen: true, doorOpen: true,
      frozenTime: 367, clicks: 41, hintsUsed: 1,
    });
    st.inventory = ['note', 'crank', 'iron-key'];
    st.startAt = Date.now() - 367000;
    say('The door swings wide. Cold hallway air, lamplight, and the whole house ticking again.');
    render();
    $('win-stats').innerHTML = `
      <div class="stat"><b>06:07</b><span>TIME</span></div>
      <div class="stat"><b>41</b><span>CLICKS</span></div>
      <div class="stat"><b>1</b><span>HINTS</span></div>
      <div class="stat"><b>3 / 3</b><span>LOCKS</span></div>`;
    $('win-screen').hidden = false;
    tickTimer();
    return;
  }
  render();
  tickTimer();
}

buildHotspots();
render();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(Number(shot));
