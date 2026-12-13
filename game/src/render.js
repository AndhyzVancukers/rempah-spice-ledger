// REMPAH — all drawing. A dusk harbour of batik dots, lantern light and
// spice sacks; cards fan along the bottom, spirits carry their intents
// overhead so every decision is readable at a glance.

import { CARDS, RELICS } from './cards.js';

const W = 1280;
const H = 720;
let hits = [];

function hit(x, y, w, h, fn) { hits.push({ x, y, w, h, fn }); }
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, str, x, y, size, color, align = 'center', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxW, size, color, lh = 17) {
  ctx.fillStyle = color;
  ctx.font = `400 ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      yy += lh;
      line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function backdrop(ctx, G) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2b1220');
  grad.addColorStop(0.45, '#4a1e2e');
  grad.addColorStop(0.75, '#7a3428');
  grad.addColorStop(1, '#2e1a12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // low sun over the harbour
  const sun = ctx.createRadialGradient(980, 150, 10, 980, 150, 260);
  sun.addColorStop(0, 'rgba(255,190,90,0.85)');
  sun.addColorStop(0.25, 'rgba(255,140,70,0.35)');
  sun.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(620, 0, 660, 460);
  ctx.fillStyle = '#ffcf87';
  ctx.beginPath(); ctx.arc(980, 150, 46, 0, Math.PI * 2); ctx.fill();
  // distant roofs and masts
  ctx.fillStyle = 'rgba(24,10,18,0.75)';
  for (let i = 0; i < 9; i++) {
    const x = i * 155 - 20;
    const hgt = 70 + ((i * 37) % 60);
    ctx.beginPath();
    ctx.moveTo(x, 470); ctx.lineTo(x + 55, 470 - hgt); ctx.lineTo(x + 130, 470);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x + 60, 470 - hgt - 46, 4, 50);
  }
  // water / quay
  ctx.fillStyle = '#1d1420';
  ctx.fillRect(0, 470, W, 250);
  ctx.strokeStyle = 'rgba(255,180,100,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 486 + i * 9;
    const x = ((i * 173 + Math.sin(G.time * 0.7 + i) * 22) % W + W) % W;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46 + (i % 4) * 14, y); ctx.stroke();
  }
  // batik dot border
  ctx.fillStyle = 'rgba(255,205,130,0.5)';
  for (let x = 14; x < W; x += 28) {
    ctx.beginPath(); ctx.arc(x, 12, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, H - 12, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // hanging lanterns
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 220;
    const sway = Math.sin(G.time * 1.1 + i * 1.7) * 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, 52); ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, 72, 2, x + sway, 72, 52);
    glow.addColorStop(0, 'rgba(255,205,110,0.75)');
    glow.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + sway, 72, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? '#e4572e' : '#f2a03d';
    rr(ctx, x + sway - 13, 54, 26, 36, 12); ctx.fill();
    ctx.fillStyle = 'rgba(60,20,10,0.65)';
    ctx.fillRect(x + sway - 13, 68, 26, 3);
    ctx.fillRect(x + sway - 13, 79, 26, 3);
  }
}

function icon(ctx, name, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.14;
  ctx.lineCap = 'round';
  if (name === 'blade' || name === 'kris') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.55);
    if (name === 'kris') {
      ctx.quadraticCurveTo(0, -s * 0.1, s * 0.55, -s * 0.6);
      ctx.quadraticCurveTo(s * 0.1, s * 0.25, -s * 0.2, s * 0.62);
    } else {
      ctx.lineTo(s * 0.55, -s * 0.6); ctx.lineTo(s * 0.18, s * 0.3);
    }
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.6); ctx.lineTo(-s * 0.15, s * 0.28); ctx.stroke();
  } else if (name === 'chili' || name === 'pepper') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.45, -s * 0.35);
    ctx.quadraticCurveTo(s * 0.65, -s * 0.15, s * 0.3, s * 0.62);
    ctx.quadraticCurveTo(s * 0.05, s * 0.1, -s * 0.45, s * 0.18);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#57a047';
    ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.35); ctx.quadraticCurveTo(-s * 0.6, -s * 0.65, -s * 0.25, -s * 0.7); ctx.stroke();
  } else if (name === 'book') {
    rr(ctx, -s * 0.48, -s * 0.6, s * 0.96, s * 1.2, s * 0.1); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,0.92)';
    rr(ctx, -s * 0.34, -s * 0.44, s * 0.68, s * 0.88, s * 0.06); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,30,0.8)'; ctx.lineWidth = s * 0.07;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-s * 0.24, -s * 0.24 + i * s * 0.26); ctx.lineTo(s * 0.24, -s * 0.24 + i * s * 0.26); ctx.stroke();
    }
  } else if (name === 'coin') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,0,0.85)'; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(120,70,0,0.9)';
    ctx.fillRect(-s * 0.13, -s * 0.13, s * 0.26, s * 0.26);
  } else if (name === 'leaf' || name === 'root') {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.65);
    ctx.quadraticCurveTo(-s * 0.7, 0, 0, -s * 0.68);
    ctx.quadraticCurveTo(s * 0.7, 0, 0, s * 0.65);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(0, s * 0.6); ctx.lineTo(0, -s * 0.6); ctx.stroke();
  } else if (name === 'wave' || name === 'sail' || name === 'drop') {
    if (name === 'drop') {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.68);
      ctx.quadraticCurveTo(s * 0.55, s * 0.05, s * 0.38, s * 0.42);
      ctx.quadraticCurveTo(0, s * 0.78, -s * 0.38, s * 0.42);
      ctx.quadraticCurveTo(-s * 0.55, s * 0.05, 0, -s * 0.68);
      ctx.fill();
    } else if (name === 'sail') {
      ctx.beginPath();
      ctx.moveTo(-s * 0.08, -s * 0.68); ctx.lineTo(s * 0.58, s * 0.34); ctx.lineTo(-s * 0.08, s * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.5); ctx.lineTo(s * 0.62, s * 0.5); ctx.lineTo(s * 0.38, s * 0.74); ctx.lineTo(-s * 0.36, s * 0.74); ctx.closePath(); ctx.fill();
    } else {
      ctx.lineWidth = s * 0.2;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        for (let x = -s * 0.65; x <= s * 0.65; x += 4) {
          const yy = -s * 0.34 + r * s * 0.34 + Math.sin(x / s * 5) * s * 0.1;
          if (x === -s * 0.65) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    }
  } else if (name === 'mortar' || name === 'nut') {
    ctx.beginPath();
    ctx.arc(0, -s * 0.05, s * 0.55, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.58, -s * 0.22, s * 1.16, s * 0.16);
    ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.62); ctx.lineTo(s * 0.42, -s * 0.18); ctx.lineWidth = s * 0.22; ctx.stroke();
  } else if (name === 'anchor') {
    ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.arc(0, -s * 0.45, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.25); ctx.lineTo(0, s * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.05); ctx.lineTo(s * 0.5, -s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.58, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  } else if (name === 'lamp') {
    rr(ctx, -s * 0.34, -s * 0.52, s * 0.68, s * 1.0, s * 0.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,190,0.95)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (name === 'scale') {
    ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.62); ctx.lineTo(0, s * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.62, -s * 0.42); ctx.lineTo(s * 0.62, -s * 0.42); ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * s * 0.62, -s * 0.42); ctx.lineTo(side * s * 0.4, s * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side * s * 0.62, -s * 0.42); ctx.lineTo(side * s * 0.84, s * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.arc(side * s * 0.62, s * 0.12, s * 0.26, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill();
    }
  } else if (name === 'mat') {
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.55 + i * 0.13;
      ctx.fillRect(-s * 0.6, -s * 0.55 + i * s * 0.3, s * 1.2, s * 0.2);
    }
    ctx.globalAlpha = 1;
  } else if (name === 'smoke' || name === 'salt') {
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.5 + i * 0.2;
      ctx.beginPath(); ctx.arc(-s * 0.25 + i * s * 0.25, s * 0.3 - i * s * 0.3, s * (0.3 - i * 0.05), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function cardFace(ctx, id, x, y, w, h, opts = {}) {
  const card = CARDS[id];
  const lift = opts.lift || 0;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 - lift);
  ctx.rotate(opts.tilt || 0);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.glow ? 26 : 12;
  ctx.shadowOffsetY = 6;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, `hsl(${card.hue} 55% 30%)`);
  grad.addColorStop(0.5, `hsl(${card.hue} 60% 20%)`);
  grad.addColorStop(1, '#241016');
  rr(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.glow ? '#ffd166' : 'rgba(255,214,150,0.75)';
  ctx.lineWidth = opts.glow ? 3.5 : 2;
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.stroke();
  // art window
  const art = ctx.createRadialGradient(0, -h * 0.16, 4, 0, -h * 0.16, w * 0.55);
  art.addColorStop(0, `hsl(${card.hue} 85% 62%)`);
  art.addColorStop(1, `hsl(${card.hue} 70% 26%)`);
  rr(ctx, -w / 2 + 9, -h / 2 + 34, w - 18, h * 0.38, 9);
  ctx.fillStyle = art; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(-w / 2 + 18 + (i % 4) * (w / 4), -h / 2 + 48 + Math.floor(i / 4) * 34, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  icon(ctx, card.icon, 0, -h * 0.17, w * 0.3, 'rgba(255,248,230,0.96)');
  text(ctx, card.name, 8, -h / 2 + 17, Math.min(15.5, w * 0.105), '#fff3d6');
  // cost orb
  ctx.beginPath(); ctx.arc(-w / 2 + 16, -h / 2 + 16, 15, 0, Math.PI * 2);
  ctx.fillStyle = opts.affordable === false ? '#5a4a52' : '#f2a03d';
  ctx.fill();
  ctx.strokeStyle = '#ffe3ae'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(card.cost), -w / 2 + 16, -h / 2 + 17, 17, '#3a1c08');
  text(ctx, card.kind.toUpperCase(), 0, h * 0.08, 11, 'rgba(255,227,174,0.85)');
  wrap(ctx, card.text, 0, h * 0.2, w - 22, 14.5, '#fdf6e3', 18);
  if (opts.key) text(ctx, opts.key, w / 2 - 14, h / 2 - 14, 12, 'rgba(255,227,174,0.8)');
  ctx.restore();
}

function topBar(ctx, G) {
  ctx.fillStyle = 'rgba(16,7,12,0.72)';
  ctx.fillRect(0, 22, W, 46);
  text(ctx, `♥ ${G.hp}/${G.maxHp}`, 92, 46, 22, G.hp <= 15 ? '#ff8fa3' : '#ffd9a0', 'left');
  icon(ctx, 'coin', 238, 46, 17, '#ffd166');
  text(ctx, String(G.coins), 262, 46, 20, '#ffe9b8', 'left');
  icon(ctx, 'book', 352, 46, 17, '#9fd8ff');
  text(ctx, `Deck ${G.deck.length}`, 376, 46, 18, '#e8f4ff', 'left');
  text(ctx, `Tonic ×${G.tonics} (T)`, 520, 46, 17, '#b8f0c8', 'left');
  let x = 700;
  for (const id of G.relics) {
    const relic = RELICS[id];
    ctx.beginPath(); ctx.arc(x, 46, 17, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(80,40,20,0.9)'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.6; ctx.stroke();
    icon(ctx, relic.icon, x, 46, 13, '#ffe3ae');
    x += 42;
  }
  if (G.relics.length) text(ctx, G.relics.map((r) => RELICS[r].name).join(' · '), x + 4, 46, 13, 'rgba(255,233,184,0.85)', 'left', '400');
  text(ctx, 'M mute', 1216, 46, 14, 'rgba(255,240,210,0.7)', 'right', '400');
}

function button(ctx, x, y, w, h, label, fn, hot = false) {
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, hot ? '#f2a03d' : '#6b3049');
  grad.addColorStop(1, hot ? '#c75b28' : '#46202f');
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 19, hot ? '#33160a' : '#fff3d6');
  hit(x, y, w, h, fn);
}

function keeper(ctx, G) {
  const bob = Math.sin(G.time * 2) * 4;
  const shake = G.time - G.shake < 0.3 ? Math.sin(G.time * 70) * 5 : 0;
  const x = 300 + shake;
  const y = 330 + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x, 472, 86, 16, 0, 0, Math.PI * 2); ctx.fill();
  // sarong cloak
  const cloak = ctx.createLinearGradient(0, y - 90, 0, y + 140);
  cloak.addColorStop(0, '#0f766e');
  cloak.addColorStop(1, '#134e4a');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x, y - 92);
  ctx.quadraticCurveTo(x + 74, y - 40, x + 62, y + 138);
  ctx.lineTo(x - 62, y + 138);
  ctx.quadraticCurveTo(x - 74, y - 40, x, y - 92);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,205,130,0.55)';
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(x - 42 + i * 21, y + 34 + r * 27, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  // sash + ledger satchel
  ctx.strokeStyle = '#f2a03d'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x - 48, y - 46); ctx.lineTo(x + 46, y + 54); ctx.stroke();
  icon(ctx, 'book', x + 58, y + 66, 30, '#8a4b2a');
  // head + headcloth
  ctx.fillStyle = '#c98a5e';
  ctx.beginPath(); ctx.arc(x, y - 112, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath(); ctx.arc(x, y - 124, 37, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 37, y - 126, 74, 12);
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 146); ctx.lineTo(x + 52, y - 168); ctx.lineTo(x + 40, y - 132);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b1608';
  ctx.beginPath(); ctx.arc(x - 12, y - 110, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 12, y - 110, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x, y - 98, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // parang in hand
  icon(ctx, 'blade', x - 76, y + 8, 44, '#dbe7f3');
  text(ctx, 'The Ledger Keeper', x, 486, 17, '#ffe9b8');
  if (G.combat) {
    if (G.combat.block > 0) {
      ctx.beginPath(); ctx.arc(x + 74, y - 76, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#2563eb'; ctx.fill();
      ctx.strokeStyle = '#bfdbfe'; ctx.lineWidth = 2.4; ctx.stroke();
      text(ctx, String(G.combat.block), x + 74, y - 75, 20, '#ffffff');
    }
    const tags = [];
    if (G.combat.playerScorch) tags.push(`Scorched ${G.combat.playerScorch}`);
    if (G.combat.playerFrail) tags.push(`Frail ${G.combat.playerFrail}`);
    if (G.combat.powers.length) tags.push(G.combat.powers.map((p) => p === 'root' ? 'Galangal +2 dmg' : 'Lantern +3 Block').join(' · '));
    if (tags.length) text(ctx, tags.join('   '), x, 508, 15, '#ffb4a2');
  }
}

function enemyFigure(ctx, G, e, actions) {
  if (e.dead) return;
  const bob = Math.sin(G.time * 1.8 + e.x) * 5;
  const flash = G.time - e.flash < 0.18;
  const x = e.x;
  const y = e.y + bob;
  const big = e.shape === 'auditor';
  const s = big ? 1.55 : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath(); ctx.ellipse(x, 472, 84 * s, 15, 0, 0, Math.PI * 2); ctx.fill();
  const body = flash ? '#ffffff' : `hsl(${e.hue} 52% 46%)`;
  const dark = `hsl(${e.hue} 55% 28%)`;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (e.shape === 'golem') {
    ctx.fillStyle = body;
    rr(ctx, -52, -86, 104, 150, 22); ctx.fill();
    rr(ctx, -88, -60, 34, 104, 16); ctx.fill();
    rr(ctx, 54, -60, 34, 104, 16); ctx.fill();
    ctx.fillStyle = dark;
    rr(ctx, -52, -16, 104, 12, 6); ctx.fill();
    rr(ctx, -52, 30, 104, 12, 6); ctx.fill();
    ctx.fillStyle = '#e8f6ff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-44 + i * 22, -86); ctx.lineTo(-34 + i * 22, -118 - (i % 2) * 14); ctx.lineTo(-24 + i * 22, -86);
      ctx.closePath(); ctx.fill();
    }
  } else if (e.shape === 'imp') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 6, 54, 72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-40, -48); ctx.lineTo(-78, -96); ctx.lineTo(-14, -70); ctx.closePath();
    ctx.moveTo(40, -48); ctx.lineTo(78, -96); ctx.lineTo(14, -70); ctx.closePath();
    ctx.fill();
    icon(ctx, 'chili', 44, 44, 42, '#e11d48');
    ctx.strokeStyle = '#57a047'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, -66); ctx.quadraticCurveTo(8, -96, 30, -102); ctx.stroke();
  } else if (e.shape === 'bat') {
    ctx.fillStyle = dark;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 26, -30);
      ctx.quadraticCurveTo(side * 116, -92, side * 128, -6);
      ctx.quadraticCurveTo(side * 92, -24, side * 86, 26);
      ctx.quadraticCurveTo(side * 56, 2, side * 30, 40);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, 46, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30, -48); ctx.lineTo(-40, -92); ctx.lineTo(-6, -62); ctx.closePath();
    ctx.moveTo(30, -48); ctx.lineTo(40, -92); ctx.lineTo(6, -62); ctx.closePath();
    ctx.fill();
    icon(ctx, 'book', 0, 42, 30, '#f5e6c8');
  } else if (e.shape === 'crab') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 18, 78, 52, 0, 0, Math.PI * 2); ctx.fill();
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(side * 92, -34, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b1220';
      ctx.beginPath();
      ctx.moveTo(side * 92, -34); ctx.lineTo(side * 128, -58); ctx.lineTo(side * 122, -16);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = body;
      ctx.strokeStyle = dark; ctx.lineWidth = 8;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(side * 62, 44 + i * 8); ctx.lineTo(side * (104 + i * 8), 78 + i * 4); ctx.stroke();
      }
      ctx.strokeStyle = dark; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(side * 24, -26); ctx.lineTo(side * 30, -66); ctx.stroke();
      ctx.fillStyle = '#fff7e0';
      ctx.beginPath(); ctx.arc(side * 30, -72, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241016';
      ctx.beginPath(); ctx.arc(side * 30, -72, 6, 0, Math.PI * 2); ctx.fill();
    }
    icon(ctx, 'coin', 0, 26, 30, '#ffd166');
  } else if (e.shape === 'auntie') {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.quadraticCurveTo(66, 10, 58, 96);
    ctx.lineTo(-58, 96);
    ctx.quadraticCurveTo(-66, 10, 0, -58);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(-30 + i * 20, 52 + (i % 2) * 18, 12 + i * 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#d9a06b';
    ctx.beginPath(); ctx.arc(0, -78, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b2430';
    ctx.beginPath(); ctx.arc(0, -106, 17, 0, Math.PI * 2); ctx.fill();
    icon(ctx, 'smoke', 62, -18, 36, 'rgba(240,220,255,0.9)');
  } else if (e.shape === 'turtle') {
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse(0, 22, 92, 66, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 8, 72, 52, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.5)'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 28, -42); ctx.lineTo(i * 34, 18); ctx.stroke();
    }
    ctx.fillStyle = '#8fbf6f';
    ctx.beginPath(); ctx.arc(92, -6, 27, 0, Math.PI * 2); ctx.fill();
    icon(ctx, 'coin', -6, -26, 28, '#ffd166');
  } else { // auditor: a storm cloud in a harbourmaster's hat, holding the book
    ctx.fillStyle = flash ? '#ffffff' : 'rgba(71,85,119,0.96)';
    for (const [cx, cy, r] of [[-58, 10, 48], [0, -26, 64], [58, 10, 48], [-30, 44, 44], [34, 44, 44]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-56, -104, 112, 16);
    rr(ctx, -38, -146, 76, 46, 8); ctx.fill();
    ctx.fillStyle = '#f2a03d';
    ctx.fillRect(-38, -112, 76, 9);
    icon(ctx, 'book', 0, 58, 44, '#7c2d12');
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-84, 52); ctx.lineTo(-62, 88); ctx.lineTo(-76, 88); ctx.lineTo(-48, 128);
    ctx.stroke();
  }
  // eyes (crab already has stalks)
  if (e.shape !== 'crab') {
    const ey = e.shape === 'auditor' ? -34 : e.shape === 'turtle' ? -12 : -38;
    const ex = e.shape === 'turtle' ? 92 : 17;
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath(); ctx.arc(ex - 17, ey, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 17, ey, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241016';
    ctx.beginPath(); ctx.arc(ex - 17, ey + 1, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 17, ey + 1, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#241016'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(ex, ey + 18, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.restore();
  // intent bubble
  const intent = e.intent;
  const iw = Math.max(150, intent.label.length * 8.4);
  const ix = Math.min(1220 - iw / 2, Math.max(60 + iw / 2, x));
  const iy = Math.max(118, y - (big ? 252 : 196));
  rr(ctx, ix - iw / 2, iy, iw, 38, 19);
  ctx.fillStyle = intent.kind === 'hit' || intent.kind === 'storm' ? 'rgba(153,27,27,0.94)' : 'rgba(30,41,59,0.94)';
  ctx.fill();
  ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 1.8; ctx.stroke();
  const glyph = { hit: 'blade', storm: 'wave', guard: 'mat', scorch: 'chili', frail: 'smoke', buff: 'root', summon: 'book' }[intent.kind];
  icon(ctx, glyph, ix - iw / 2 + 24, iy + 19, 15, '#ffe3ae');
  text(ctx, intent.label, ix + 14, iy + 20, 16, '#fff7e0');
  // name + hp
  text(ctx, e.name, x, 448, 18, '#ffe9b8');
  const bw = 190;
  rr(ctx, x - bw / 2, 460, bw, 17, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill();
  rr(ctx, x - bw / 2 + 2, 462, (bw - 4) * Math.max(0, e.hp / e.maxHp), 13, 6);
  ctx.fillStyle = e.hp / e.maxHp > 0.35 ? '#e4572e' : '#ef233c'; ctx.fill();
  text(ctx, `${Math.max(0, e.hp)}/${e.maxHp}`, x, 469, 13, '#ffffff');
  const tags = [];
  if (e.block) tags.push(`Block ${e.block}`);
  if (e.scorch) tags.push(`Scorched ${e.scorch}`);
  if (e.frail) tags.push(`Frail ${e.frail}`);
  if (e.exposed) tags.push(`Exposed ${e.exposed}`);
  if (e.strength) tags.push(`Strength +${e.strength}`);
  if (tags.length) text(ctx, tags.join(' · '), x, 490, 14.5, '#ffb4a2');
  hit(x - 95, y - 130 * s, 190, 260 * s, () => actions.enemy(e));
}

function combatScene(ctx, G, actions) {
  const c = G.combat;
  keeper(ctx, G);
  c.enemies.forEach((e) => enemyFigure(ctx, G, e, actions));
  text(ctx, G.message, 640, 92, 19, '#ffe9b8');
  // log
  ctx.fillStyle = 'rgba(16,7,12,0.55)';
  rr(ctx, 24, 84, 330, 104, 12); ctx.fill();
  G.log.slice(0, 5).forEach((line, i) => {
    text(ctx, line, 40, 104 + i * 21, 14, i === 0 ? '#fff3d6' : 'rgba(255,240,210,0.62)', 'left', '400');
  });
  // energy orb (Bara = coals)
  const orb = ctx.createRadialGradient(96, 612, 6, 96, 612, 62);
  orb.addColorStop(0, '#ffe3ae');
  orb.addColorStop(0.45, '#f2792e');
  orb.addColorStop(1, 'rgba(180,50,20,0.15)');
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(96, 612, 60, 0, Math.PI * 2); ctx.fill();
  text(ctx, `${c.energy}/${c.maxEnergy}`, 96, 606, 30, '#3a1408');
  text(ctx, 'BARA', 96, 636, 14, '#5a2408');
  text(ctx, `Draw ${c.drawPile.length}`, 96, 692, 15, '#cfe8ff');
  text(ctx, `Discard ${c.discard.length} · Exhaust ${c.exhaust.length}`, 1120, 692, 15, '#e8d8ff');
  text(ctx, `Turn ${c.turn}`, 640, 556, 16, 'rgba(255,233,184,0.9)');
  if (G.selected >= 0) text(ctx, 'Click a spirit to aim the card', 640, 584, 18, '#ffd166');
  // hand fan
  const hand = c.hand;
  const cw = 140;
  const ch = 208;
  const spread = Math.min(146, 860 / Math.max(1, hand.length));
  const startX = 640 - ((hand.length - 1) * spread) / 2 - cw / 2;
  hand.forEach((id, i) => {
    const card = CARDS[id];
    const x = startX + i * spread;
    const y = 500 + Math.abs(i - (hand.length - 1) / 2) * 7;
    const hovered = G.hover && G.hover.x >= x && G.hover.x <= x + cw && G.hover.y >= y - 40 && G.hover.y <= y + ch;
    cardFace(ctx, id, x, y, cw, ch, {
      tilt: (i - (hand.length - 1) / 2) * 0.035,
      lift: hovered ? 34 : G.selected === i ? 22 : 0,
      glow: G.selected === i,
      affordable: card.cost <= c.energy,
      key: String(i + 1),
    });
    hit(x, y - 40, cw, ch, () => actions.card(i));
  });
  button(ctx, 1086, 560, 168, 56, 'End Turn (E)', actions.endTurn, true);
  button(ctx, 1086, 492, 168, 48, `Tonic +14 (${G.tonics})`, actions.tonic);
}

const ROOM_GLYPH = { fight: 'blade', elite: 'anchor', rest: 'lamp', shop: 'coin', event: 'smoke', boss: 'wave' };
const ROOM_LABEL = { fight: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', boss: 'BOSS' };

function mapScene(ctx, G, actions, available) {
  text(ctx, 'The Spice Route', 640, 96, 34, '#ffe9b8');
  text(ctx, G.message, 640, 128, 17, '#ffd9a0', 'center', '400');
  // paths
  for (const row of G.map) for (const node of row) {
    for (const col of node.next) {
      const target = G.map[node.row + 1][col];
      ctx.strokeStyle = node.done && available(target) ? 'rgba(255,209,102,0.95)' : 'rgba(255,220,170,0.30)';
      ctx.lineWidth = node.done && available(target) ? 3.4 : 2;
      ctx.setLineDash([7, 8]);
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 26);
      ctx.quadraticCurveTo((node.x + target.x) / 2, (node.y + target.y) / 2, target.x, target.y + 26);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const row of G.map) for (const node of row) {
    const open = available(node);
    const pulse = open ? Math.sin(G.time * 3.4) * 3 : 0;
    ctx.beginPath(); ctx.arc(node.x, node.y, 24 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = node.done ? '#0f766e' : open ? '#f2a03d' : 'rgba(52,28,40,0.92)';
    ctx.fill();
    ctx.strokeStyle = open ? '#fff3d6' : 'rgba(255,217,160,0.55)';
    ctx.lineWidth = open ? 3 : 1.8;
    ctx.stroke();
    icon(ctx, ROOM_GLYPH[node.type], node.x, node.y, 17, node.done || open ? '#fff7e0' : 'rgba(255,233,184,0.65)');
    text(ctx, ROOM_LABEL[node.type], node.x, node.y + 36, 13, open ? '#ffd166' : 'rgba(255,233,184,0.72)');
    if (open) text(ctx, node.name, node.x, node.y - 40, 15, '#fff3d6');
    if (open) hit(node.x - 34, node.y - 34, 68, 68, () => actions.node(node));
  }
  // side panel: deck + relics
  ctx.fillStyle = 'rgba(16,7,12,0.62)';
  rr(ctx, 28, 150, 232, 430, 14); ctx.fill();
  text(ctx, 'Your Deck', 144, 178, 19, '#ffe9b8');
  const counts = {};
  G.deck.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
  Object.entries(counts).slice(0, 13).forEach(([id, n], i) => {
    text(ctx, `${CARDS[id].name} ×${n}`, 46, 208 + i * 24, 14.5, '#fdf6e3', 'left', '400');
    text(ctx, String(CARDS[id].cost), 240, 208 + i * 24, 14, '#ffd166', 'right');
  });
  ctx.fillStyle = 'rgba(16,7,12,0.62)';
  rr(ctx, 1020, 150, 232, 300, 14); ctx.fill();
  text(ctx, 'Relics', 1136, 178, 19, '#ffe9b8');
  if (!G.relics.length) wrap(ctx, 'Beat an elite harbour to earn one.', 1136, 220, 200, 14.5, 'rgba(255,240,210,0.75)');
  G.relics.forEach((id, i) => {
    icon(ctx, RELICS[id].icon, 1052, 216 + i * 58, 17, '#ffd166');
    text(ctx, RELICS[id].name, 1078, 206 + i * 58, 15.5, '#fff3d6', 'left');
    wrap(ctx, RELICS[id].text, 1152, 232 + i * 58, 188, 12.5, 'rgba(255,240,210,0.75)', 15);
  });
  text(ctx, `Spirits settled: ${G.kills} · Cards played: ${G.cardsPlayed}`, 640, 692, 15, 'rgba(255,233,184,0.8)');
}

function choiceScene(ctx, G, actions) {
  text(ctx, G.screen === 'reward' ? 'Spoils of the Harbour' : G.screen === 'rest' ? 'Rest at the Lantern' : G.screen === 'shop' ? 'The Night Bazaar' : 'A Strange Tide', 640, 104, 34, '#ffe9b8');
  wrap(ctx, G.message, 640, 142, 900, 18, '#ffd9a0', 22);
  if (G.pendingRelic) {
    const relic = RELICS[G.pendingRelic];
    rr(ctx, 360, 168, 560, 58, 14);
    ctx.fillStyle = 'rgba(80,40,20,0.9)'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    icon(ctx, relic.icon, 402, 197, 22, '#ffd166');
    text(ctx, `Relic: ${relic.name} — ${relic.text}`, 656, 197, 16, '#fff3d6');
  }
  if (G.screen === 'reward' || G.screen === 'rest') {
    const ids = G.choices;
    ids.forEach((id, i) => {
      const x = 640 - ids.length * 105 + i * 210;
      cardFace(ctx, id, x, 262, 190, 266, { glow: G.screen === 'rest' });
      if (G.screen === 'rest') text(ctx, `Upgrade to ${CARDS[id + '2'].name}`, x + 95, 556, 16, '#8affc1');
      hit(x, 262, 190, 266, () => (G.screen === 'reward' ? actions.reward(id) : actions.restUpgrade(id)));
    });
    if (G.screen === 'reward') button(ctx, 540, 580, 200, 54, 'Skip card', () => actions.reward(null));
    else {
      button(ctx, 440, 592, 190, 54, 'Heal 30%', actions.restHeal, true);
      button(ctx, 660, 592, 190, 54, 'Leave', actions.leave);
      if (!ids.length) text(ctx, 'Nothing left to upgrade — rest instead.', 640, 330, 19, '#fff3d6');
    }
  } else if (G.screen === 'shop') {
    G.shop.forEach((item, i) => {
      const x = 640 - G.shop.length * 105 + i * 210;
      cardFace(ctx, item.id, x, 238, 190, 266, { affordable: G.coins >= item.price && !item.sold });
      if (item.sold) text(ctx, 'SOLD', x + 95, 371, 34, '#ff8fa3');
      else {
        icon(ctx, 'coin', x + 62, 534, 16, '#ffd166');
        text(ctx, String(item.price), x + 108, 534, 20, G.coins >= item.price ? '#ffe9b8' : '#ff8fa3');
      }
      hit(x, 238, 190, 266, () => actions.shopBuy(item));
    });
    button(ctx, 330, 592, 200, 54, 'Tonic · 40', actions.shopTonic);
    button(ctx, 555, 592, 220, 54, 'Remove a card · 75', actions.shopRemove);
    button(ctx, 800, 592, 170, 54, 'Sail on', actions.leave, true);
  } else if (G.screen === 'event') {
    const options = [
      ['Pry open the tide chest', 'Gain a random card. Lose 6 HP.'],
      ['Sell the stranger a blank page', 'Gain 45 coins. No questions asked.'],
      ['Share your rice and stories', 'Heal 10 HP.'],
    ];
    options.forEach(([title, sub], i) => {
      const y = 250 + i * 112;
      rr(ctx, 340, y, 600, 88, 16);
      ctx.fillStyle = 'rgba(36,16,28,0.9)'; ctx.fill();
      ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, title, 640, y + 30, 21, '#fff3d6');
      text(ctx, sub, 640, y + 60, 16, 'rgba(255,233,184,0.85)', 'center', '400');
      hit(340, y, 600, 88, () => actions.event(i));
    });
  }
}

function titleScene(ctx, G, actions) {
  text(ctx, 'REMPAH', 640, 178, 104, '#ffe9b8');
  text(ctx, '— The Last Spice Ledger —', 640, 244, 30, '#ffb4a2');
  wrap(ctx, 'The monsoon auditor is coming to collect every debt on the spice route. '
    + 'Sail eight harbours, build a deck of chili, kris and hard bargains, read each '
    + 'spirit\'s intent, and settle the final page before the storm does.', 640, 312, 820, 19, '#fdf6e3', 26);
  ['chili', 'kris', 'lantern'].forEach((id, i) => {
    cardFace(ctx, id, 442 + i * 150, 392, 128, 180, { tilt: (i - 1) * 0.09 });
  });
  button(ctx, 520, 604, 240, 60, 'Open the Ledger', actions.start, true);
  text(ctx, 'Click cards or press 1–8 · E ends turn · T tonic · M mute', 640, 692, 15, 'rgba(255,233,184,0.85)');
}

function endScene(ctx, G, actions) {
  const won = G.screen === 'victory';
  text(ctx, won ? 'The Ledger Balances' : 'The Ledger Closes', 640, 210, 58, won ? '#8affc1' : '#ff8fa3');
  wrap(ctx, won
    ? 'The Auditor stamps the final page, bows to the keeper who out-bargained the storm, and dissolves into rain over a harbour that smells of clove and freedom.'
    : 'Salt water takes the ink, the route, and one stubborn keeper. The spirits keep the harbour — this time.', 640, 292, 760, 20, '#fdf6e3', 28);
  text(ctx, `Harbours reached: ${Math.max(0, G.row + 1)}/8 · Spirits settled: ${G.kills} · Cards played: ${G.cardsPlayed} · Deck: ${G.deck.length} cards · Relics: ${G.relics.length}`, 640, 392, 19, '#ffe9b8');
  if (G.relics.length) text(ctx, G.relics.map((r) => RELICS[r].name).join(' · '), 640, 430, 17, '#ffd9a0');
  button(ctx, 520, 500, 240, 60, 'Sail Again (R)', actions.start, true);
}

export function draw(ctx, G, actions, available) {
  hits = [];
  ctx.clearRect(0, 0, W, H);
  const shakeX = G.time - G.shake < 0.25 ? Math.sin(G.time * 80) * 4 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  backdrop(ctx, G);
  if (G.screen !== 'title') topBar(ctx, G);
  if (G.screen === 'title') titleScene(ctx, G, actions);
  else if (G.screen === 'map') mapScene(ctx, G, actions, available);
  else if (G.screen === 'combat') combatScene(ctx, G, actions);
  else if (G.screen === 'over' || G.screen === 'victory') endScene(ctx, G, actions);
  else choiceScene(ctx, G, actions);
  // particles + floaters ride above everything
  for (const p of G.particles) {
    const age = G.time - p.born;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.fillStyle = `hsl(${p.hue} 85% 65%)`;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 260 * age * age, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of G.floaters) {
    const age = G.time - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
    text(ctx, f.text, f.x, f.y - age * 46, 24, f.color);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  return hits;
}
