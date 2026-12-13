// REMPAH — The Last Spice Ledger. Game state, map, combat and input.
// Rendering lives in render.js, tables in cards.js, sound in audio.js.

import { CARDS, ENEMIES, RELICS, REWARD_POOL, starterDeck, upgraded, cardPrice } from './cards.js';
import { draw } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
export const W = 1280;
export const H = 720;

const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || (Date.now() % 100000);
function rng() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
const ri = (n) => Math.floor(rng() * n);
const pick = (arr) => arr[ri(arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = ri(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const G = {
  screen: 'title', hp: 62, maxHp: 62, coins: 99, tonics: 1,
  deck: starterDeck(), relics: [], map: [], row: -1, node: null,
  combat: null, choices: [], shop: [], message: '', log: [],
  floaters: [], particles: [], selected: -1, hover: null,
  kills: 0, cardsPlayed: 0, shake: 0, time: 0, pendingRelic: null,
};

function say(text) { status.textContent = text; }
function log(text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 5);
}
function floater(x, y, text, color) {
  G.floaters.push({ x, y, text, color, born: G.time });
}
function burst(x, y, hue, n = 14) {
  for (let i = 0; i < n; i++) {
    G.particles.push({
      x, y, vx: (rng() - 0.5) * 260, vy: -rng() * 220 - 40,
      hue, born: G.time, life: 0.6 + rng() * 0.5, r: 2 + rng() * 4,
    });
  }
}

// ---------- map ----------
const ROOM_NAMES = {
  fight: ['Salt Market', 'Pepper Steps', 'Tide Warehouse', 'Clove Alley', 'Harbour Gate'],
  elite: ['The Toll Bridge', 'Customs House', 'The Brass Vault'],
  rest: ['Warung Lantern', 'Quiet Jetty', 'Auntie\'s Porch'],
  shop: ['Night Bazaar', 'The Coin Changer', 'Sack & Scale'],
  event: ['Flooded Shrine', 'A Stranger\'s Boat', 'The Old Ledger'],
  boss: ['The Monsoon Court'],
};

function buildMap() {
  G.map = [];
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    const count = r === rows - 1 ? 1 : 3;
    const rowNodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'fight';
      if (r === rows - 1) type = 'boss';
      else if (r === 3) type = ['elite', 'shop', 'rest'][i];
      else if (r === 6) type = ['rest', 'elite', 'shop'][i];
      else if (r > 0) type = pick(['fight', 'fight', 'fight', 'event', 'shop', 'rest']);
      rowNodes.push({
        row: r, col: i, type, name: pick(ROOM_NAMES[type]),
        x: count === 1 ? 640 : 340 + i * 300, y: 636 - r * 61,
        done: false, next: [],
      });
    }
    G.map.push(rowNodes);
  }
  for (let r = 0; r < rows - 1; r++) {
    for (const node of G.map[r]) {
      const targets = G.map[r + 1];
      if (targets.length === 1) node.next = [0];
      else {
        node.next = [node.col];
        if (rng() < 0.55) {
          const other = node.col + (rng() < 0.5 ? -1 : 1);
          if (other >= 0 && other < 3) node.next.push(other);
        }
      }
    }
  }
}

function available(node) {
  if (G.row === -1) return node.row === 0;
  if (node.row !== G.row + 1 || !G.node) return false;
  return G.node.next.includes(node.col);
}

// ---------- combat ----------
function makeEnemy(type, scale) {
  const base = ENEMIES[type];
  const hp = Math.round(base.hp * scale);
  return {
    type, name: base.name, shape: base.shape, hue: base.hue,
    hp, maxHp: hp, block: 0, scorch: 0, frail: 0, exposed: 0,
    strength: 0, moveIdx: ri(base.moves.length), moves: base.moves,
    intent: null, flash: 0,
  };
}

function setIntent(e) {
  const move = e.moves[e.moveIdx % e.moves.length];
  e.moveIdx++;
  const depth = Math.max(0, G.row);
  const table = {
    hit:    { kind: 'hit',    value: 7 + depth + e.strength, label: `Attacks for ${7 + depth + e.strength}` },
    heavy:  { kind: 'hit',    value: 13 + depth + e.strength, label: `Heavy hit ${13 + depth + e.strength}` },
    guard:  { kind: 'guard',  value: 9 + depth, label: `Gains ${9 + depth} Block` },
    scorch: { kind: 'scorch', value: 2, label: 'You gain 2 Scorched' },
    frail:  { kind: 'frail',  value: 2, label: 'You gain 2 Frail' },
    dance:  { kind: 'buff',   value: 2, label: 'Gains 2 Strength' },
    summon: { kind: 'summon', value: 0, label: 'Calls a Ledger Bat' },
    storm:  { kind: 'storm',  value: 9 + depth, label: `Storm: ${9 + depth} to you, twice` },
  };
  e.intent = table[move];
}

function startCombat(kind) {
  const depth = Math.max(0, G.row);
  let types;
  if (kind === 'boss') types = ['auditor'];
  else if (kind === 'elite') types = [pick(['tollTurtle', 'crabBroker']), pick(['ledgerBat', 'pepperImp'])];
  else if (depth < 2) types = [pick(['saltGolem', 'pepperImp', 'ledgerBat'])];
  else types = shuffle(['saltGolem', 'pepperImp', 'ledgerBat', 'crabBroker', 'smokeAuntie']).slice(0, rng() < 0.6 ? 2 : 1);
  const scale = kind === 'boss' ? 1 : 1 + depth * 0.07;
  const enemies = types.map((t) => makeEnemy(t, scale));
  enemies.forEach((e, i) => {
    e.x = enemies.length === 1 ? 900 : 790 + i * 260;
    e.y = 300;
    if (G.relics.includes('driedChili')) e.scorch += 2;
    setIntent(e);
  });
  G.combat = {
    kind, enemies, hand: [], drawPile: shuffle([...G.deck]), discard: [], exhaust: [],
    energy: 3 + (G.relics.includes('monsoonBell') ? 1 : 0),
    maxEnergy: 3 + (G.relics.includes('monsoonBell') ? 1 : 0),
    block: G.relics.includes('brassScale') ? 8 : 0,
    turn: 1, powers: [], nextBara: 0, firstAttack: true,
    playerScorch: 0, playerFrail: 0, over: false,
  };
  G.selected = -1;
  drawCards(5 + (G.relics.includes('spareSail') ? 1 : 0));
  G.screen = 'combat';
  G.message = kind === 'boss' ? 'The Auditor opens the final page.' : `${enemies.map((e) => e.name).join(' & ')} block the route!`;
  log(G.message);
  say(G.message);
  if (kind === 'boss') sfx.gong();
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 8) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(c.discard);
      c.discard = [];
      log('Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
    sfx.draw();
  }
}

function damageEnemy(e, raw) {
  const c = G.combat;
  let dmg = raw;
  if (c.powers.includes('root')) dmg += 2;
  if (c.firstAttack && G.relics.includes('ironMortar')) { dmg += 6; }
  c.firstAttack = false;
  if (e.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  dmg -= blocked;
  e.hp -= dmg;
  e.flash = G.time;
  floater(e.x, e.y - 120, dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? '#ffd166' : '#9fd8ff');
  burst(e.x, e.y - 40, e.hue, dmg > 0 ? 16 : 6);
  sfx.hit();
  if (e.hp <= 0 && !e.dead) {
    e.dead = true;
    G.kills++;
    floater(e.x, e.y - 160, 'Settled!', '#8affc1');
    burst(e.x, e.y - 40, 45, 30);
    sfx.coin();
  }
  return e.dead;
}

function hurtPlayer(raw, source) {
  const c = G.combat;
  let dmg = raw;
  if (source && source.frail > 0) dmg = Math.floor(dmg * 0.75);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  G.hp -= dmg;
  G.shake = G.time;
  floater(300, 250, dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? '#ff8fa3' : '#9fd8ff');
  if (dmg > 0) sfx.hurt(); else sfx.block();
  if (G.hp <= 0) {
    G.hp = 0;
    G.screen = 'over';
    sfx.lose();
    say('The ledger closes. Run over.');
  }
}

function playCard(index, target) {
  const c = G.combat;
  if (!c || c.over || G.screen !== 'combat') return;
  const id = c.hand[index];
  const card = CARDS[id];
  if (!card || card.cost > c.energy) { log('Not enough Bara.'); return; }
  const alive = c.enemies.filter((e) => !e.dead);
  const needsTarget = card.dmg && !card.all && !card.random;
  if (needsTarget && !target) {
    if (alive.length === 1) target = alive[0];
    else { G.selected = index; log(`Choose a target for ${card.name}.`); return; }
  }
  c.energy -= card.cost;
  c.hand.splice(index, 1);
  G.selected = -1;
  G.cardsPlayed++;
  sfx.card();
  log(`Played ${card.name}.`);
  let killed = false;
  if (card.dmg) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (card.all) alive.forEach((e) => { if (damageEnemy(e, card.dmg)) killed = true; });
      else if (card.random) {
        const pool = c.enemies.filter((e) => !e.dead);
        if (pool.length && damageEnemy(pick(pool), card.dmg)) killed = true;
      } else if (target && !target.dead) {
        const bonus = card.saltBonus ? card.saltBonus * target.scorch : 0;
        if (damageEnemy(target, card.dmg + bonus)) killed = true;
      }
    }
  }
  if (card.scorch && target) { target.scorch += card.scorch; floater(target.x, target.y - 150, `Scorched ${target.scorch}`, '#ff9f5a'); sfx.burn(); }
  if (card.scorchAll) alive.forEach((e) => { e.scorch += card.scorchAll; });
  if (card.frail && target) target.frail += card.frail;
  if (card.exposed && target) target.exposed += card.exposed;
  if (card.frailAll) alive.forEach((e) => { e.frail += card.frailAll; });
  if (card.block) { c.block += card.block; floater(300, 220, `+${card.block} Block`, '#9fd8ff'); sfx.block(); }
  if (card.bara) c.energy += card.bara;
  if (card.nextBara) c.nextBara += card.nextBara;
  if (card.heal) { G.hp = Math.min(G.maxHp, G.hp + card.heal); floater(300, 220, `+${card.heal} HP`, '#8affc1'); }
  if (card.selfHarm) { G.hp = Math.max(1, G.hp - card.selfHarm); floater(300, 250, `-${card.selfHarm}`, '#ff8fa3'); }
  if (card.power) { c.powers.push(card.power); floater(300, 190, card.name + '!', '#e0aaff'); }
  if (card.coinOnKill && killed) { G.coins += card.coinOnKill; sfx.coin(); }
  if (card.draw) drawCards(card.draw);
  if (card.discardRandom && c.hand.length) {
    const lost = c.hand.splice(ri(c.hand.length), 1)[0];
    c.discard.push(lost);
    log(`Discarded ${CARDS[lost].name}.`);
  }
  if (card.exhaust) c.exhaust.push(id); else c.discard.push(id);
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return;
  if (c.enemies.every((e) => e.dead)) {
    c.over = true;
    if (c.kind === 'boss') {
      G.screen = 'victory';
      sfx.win();
      say('The last page balances. You win.');
      return;
    }
    let coins = c.kind === 'elite' ? 55 + ri(25) : 18 + ri(16) + G.row * 3;
    if (G.relics.includes('coinPouch')) coins = Math.round(coins * 1.4);
    G.coins += coins;
    if (c.kind === 'elite') {
      const pool = Object.keys(RELICS).filter((r) => !G.relics.includes(r));
      G.pendingRelic = pool.length ? pick(pool) : null;
      if (G.relics.includes('monsoonBell')) G.hp = Math.min(G.maxHp, G.hp + 4);
    }
    G.choices = shuffle([...REWARD_POOL]).slice(0, 3);
    G.message = `Route cleared! +${coins} coins. Choose a card for your deck.`;
    G.screen = 'reward';
    sfx.win();
    say(G.message);
  }
}

function endTurn() {
  const c = G.combat;
  if (!c || c.over || G.screen !== 'combat') return;
  c.discard.push(...c.hand);
  c.hand = [];
  G.selected = -1;
  // Scorched burns before a spirit acts.
  for (const e of c.enemies) {
    if (e.dead || e.scorch <= 0) continue;
    e.hp -= e.scorch;
    floater(e.x, e.y - 130, `Scorched -${e.scorch}`, '#ff9f5a');
    burst(e.x, e.y - 60, 18, 12);
    sfx.burn();
    e.scorch = Math.max(0, e.scorch - 1);
    if (e.hp <= 0 && !e.dead) { e.dead = true; G.kills++; floater(e.x, e.y - 170, 'Burned out!', '#8affc1'); }
  }
  checkCombatEnd();
  if (G.screen !== 'combat') return;
  for (const e of c.enemies) {
    if (e.dead || G.screen !== 'combat') continue;
    const intent = e.intent;
    log(`${e.name}: ${intent.label}.`);
    if (intent.kind === 'hit') hurtPlayer(intent.value, e);
    else if (intent.kind === 'storm') { hurtPlayer(intent.value, e); if (G.screen === 'combat') hurtPlayer(intent.value, e); }
    else if (intent.kind === 'guard') { e.block += intent.value; floater(e.x, e.y - 130, `+${intent.value} Block`, '#9fd8ff'); }
    else if (intent.kind === 'scorch') { c.playerScorch += intent.value; floater(300, 220, 'Scorched!', '#ff9f5a'); }
    else if (intent.kind === 'frail') { c.playerFrail += intent.value; floater(300, 220, 'Frail!', '#e0aaff'); }
    else if (intent.kind === 'buff') { e.strength += intent.value; floater(e.x, e.y - 130, '+Strength', '#ffd166'); }
    else if (intent.kind === 'summon' && c.enemies.filter((x) => !x.dead).length < 3) {
      const bat = makeEnemy('ledgerBat', 1);
      bat.x = e.x + 250; bat.y = 300; setIntent(bat);
      c.enemies.push(bat);
      log('A Ledger Bat flutters in!');
    }
    if (e.frail > 0) e.frail--;
    if (e.exposed > 0) e.exposed--;
    setIntent(e);
  }
  if (G.screen !== 'combat') return;
  c.turn++;
  c.block = c.powers.includes('lantern') ? 3 : 0;
  if (c.playerScorch > 0) {
    G.hp -= c.playerScorch;
    floater(300, 250, `Scorched -${c.playerScorch}`, '#ff9f5a');
    c.playerScorch = Math.max(0, c.playerScorch - 1);
    if (G.hp <= 0) { G.hp = 0; G.screen = 'over'; sfx.lose(); return; }
  }
  c.energy = c.maxEnergy + c.nextBara;
  c.nextBara = 0;
  drawCards(5);
  log(`Turn ${c.turn}. Your move, keeper.`);
}

// ---------- rooms ----------
function enterNode(node) {
  G.node = node;
  G.row = node.row;
  node.done = true;
  sfx.pluck(node.row);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') {
    G.choices = shuffle(G.deck.filter((id) => upgraded(id))).slice(0, 3);
    G.message = 'A lantern, a bench, a moment to breathe.';
    G.screen = 'rest';
  } else if (node.type === 'shop') {
    G.shop = shuffle([...REWARD_POOL]).slice(0, 3).map((id) => ({ id, price: cardPrice(id), sold: false }));
    G.message = 'Sacks of clove, coils of rope, cards under glass.';
    G.screen = 'shop';
  } else if (node.type === 'event') {
    G.message = 'The tide left something strange on the steps.';
    G.screen = 'event';
  }
  say(`${node.name}. ${G.message}`);
}

function finishRoom() {
  G.screen = 'map';
  G.combat = null;
  G.message = G.row >= 7 ? '' : 'Choose the next harbour on the route.';
}

function newRun() {
  seed = Number(params.get('seed')) || (Date.now() % 100000);
  Object.assign(G, {
    hp: 62, maxHp: 62, coins: 99, tonics: 1, deck: starterDeck(), relics: [],
    row: -1, node: null, combat: null, choices: [], shop: [], log: [],
    floaters: [], particles: [], selected: -1, kills: 0, cardsPlayed: 0,
    pendingRelic: null,
  });
  buildMap();
  G.screen = 'map';
  G.message = 'The monsoon comes in eight harbours. Choose your first landing.';
  say(G.message);
}

// ---------- actions from render hit-boxes ----------
export const actions = {
  start: () => newRun(),
  node: (node) => { if (available(node)) enterNode(node); },
  card: (i) => playCard(i, null),
  enemy: (e) => { if (G.selected >= 0) playCard(G.selected, e); },
  endTurn: () => endTurn(),
  tonic: () => {
    if (G.tonics > 0 && G.screen === 'combat') {
      G.tonics--;
      G.hp = Math.min(G.maxHp, G.hp + 14);
      floater(300, 220, '+14 HP', '#8affc1');
      sfx.coin();
      log('Drank a ginger tonic. +14 HP.');
    }
  },
  reward: (id) => {
    if (id) { G.deck.push(id); log(`${CARDS[id].name} added to the deck.`); }
    if (G.pendingRelic) {
      G.relics.push(G.pendingRelic);
      log(`Relic gained: ${RELICS[G.pendingRelic].name}.`);
      G.pendingRelic = null;
    }
    finishRoom();
  },
  restHeal: () => {
    const heal = Math.round(G.maxHp * 0.3);
    G.hp = Math.min(G.maxHp, G.hp + heal);
    G.message = `You rest and recover ${heal} HP.`;
    finishRoom();
  },
  restUpgrade: (id) => {
    const idx = G.deck.indexOf(id);
    if (idx >= 0) G.deck[idx] = upgraded(id);
    finishRoom();
  },
  shopBuy: (item) => {
    if (!item.sold && G.coins >= item.price) {
      G.coins -= item.price;
      item.sold = true;
      G.deck.push(item.id);
      sfx.coin();
      log(`Bought ${CARDS[item.id].name}.`);
    }
  },
  shopTonic: () => {
    if (G.coins >= 40) { G.coins -= 40; G.tonics++; sfx.coin(); }
  },
  shopRemove: () => {
    if (G.coins >= 75 && G.deck.length > 6) {
      G.coins -= 75;
      const idx = ri(G.deck.length);
      log(`Removed ${CARDS[G.deck[idx]].name} from the deck.`);
      G.deck.splice(idx, 1);
    }
  },
  leave: () => finishRoom(),
  event: (which) => {
    if (which === 0) { G.hp = Math.max(1, G.hp - 6); G.deck.push(pick(REWARD_POOL)); G.message = 'You pry the chest open: a card, and a splintered palm (-6 HP).'; }
    if (which === 1) { G.coins += 45; G.message = 'You sell the stranger a blank page. +45 coins, no questions.'; }
    if (which === 2) { G.hp = Math.min(G.maxHp, G.hp + 10); G.message = 'You share your rice and stories. +10 HP.'; }
    sfx.coin();
    finishRoom();
  },
  mute: () => setMuted(!isMuted()),
};

// ---------- input ----------
let hits = [];
function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * W,
    y: (ev.clientY - rect.top) / rect.height * H,
  };
}
canvas.addEventListener('pointermove', (ev) => { G.hover = toGame(ev); });
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
      h.fn();
      return;
    }
  }
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') actions.mute();
  if (G.screen === 'title' && (k === 'enter' || k === ' ')) newRun();
  if (G.screen === 'combat') {
    if (k === 'e') endTurn();
    if (k === 't') actions.tonic();
    const n = Number(k);
    if (n >= 1 && n <= 8) playCard(n - 1, null);
  }
  if ((G.screen === 'over' || G.screen === 'victory') && k === 'r') newRun();
});

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging: ?shot=title|map|combat|boss&seed=7 renders a real,
// deterministic moment of the game for the entry's screenshots.
const shot = params.get('shot');
if (shot && shot !== 'title') {
  newRun();
  if (shot === 'map') {
    G.deck.push('kris', 'mortar', 'lantern');
    G.relics.push('brassScale', 'driedChili');
    G.coins = 137; G.hp = 48;
    enterNode(G.map[0][1]);
    G.screen = 'map';
    G.message = 'One harbour settled. The route forks — choose where to land next.';
  } else if (shot === 'combat' || shot === 'boss') {
    G.deck.push('kris', 'mortar', 'lantern', 'anchor', 'monsoon');
    G.relics.push('brassScale', 'driedChili', 'spareSail');
    G.hp = shot === 'boss' ? 44 : 51;
    G.row = shot === 'boss' ? 7 : 2;
    startCombat(shot === 'boss' ? 'boss' : 'elite');
    if (shot === 'combat') {
      G.combat.hand = ['kris', 'chili', 'sail', 'mortar', 'nutmeg', 'lantern'];
      G.combat.enemies[0].scorch = 3;
      G.combat.block = 8;
    } else {
      G.combat.hand = ['monsoon', 'anchor', 'ledger', 'turmeric', 'parang2', 'woven2'];
      G.combat.enemies[0].hp = 96;
      G.combat.enemies[0].scorch = 4;
    }
  } else if (shot === 'reward' || shot === 'shop' || shot === 'rest' || shot === 'event') {
    G.relics.push('brassScale');
    G.row = 2;
    if (shot === 'reward') {
      G.choices = ['kris', 'lantern', 'anchor'];
      G.pendingRelic = 'driedChili';
      G.message = 'Route cleared! +58 coins. Choose a card for your deck.';
      G.screen = 'reward';
    } else if (shot === 'shop') {
      G.shop = [{ id: 'monsoon', price: 120, sold: false }, { id: 'sail', price: 70, sold: false }, { id: 'nutmeg', price: 45, sold: true }];
      G.message = 'Sacks of clove, coils of rope, cards under glass.';
      G.screen = 'shop';
    } else if (shot === 'rest') {
      G.choices = ['parang', 'woven', 'chili'];
      G.message = 'A lantern, a bench, a moment to breathe.';
      G.screen = 'rest';
    } else {
      G.message = 'The tide left something strange on the steps.';
      G.screen = 'event';
    }
  }
}

let last = performance.now();
function frame(now) {
  G.time = now / 1000;
  G.floaters = G.floaters.filter((f) => G.time - f.born < 1.4);
  G.particles = G.particles.filter((p) => G.time - p.born < p.life);
  hits = draw(ctx, G, actions, available) || [];
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__rempah = { G, actions, newRun };
