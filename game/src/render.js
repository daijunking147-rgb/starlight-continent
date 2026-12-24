// Renderer: pre-rendered terrain, landmarks, people, route, minimap and HUD.
// All art is canvas shapes — no images, fonts or network requests.
import { WORLD, LANDMARKS, NPCS, SHARDS, QUESTS } from "./config.js";
import { questTarget } from "./world.js";

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const ROADS = [
  [[1600, 1250], [1100, 1500], [700, 1780]],
  [[1600, 1250], [2000, 1450], [2350, 1650]],
  [[1600, 1250], [1200, 900], [830, 700]],
  [[1600, 1250], [2150, 950], [2620, 640]],
  [[1600, 1250], [1680, 800], [1750, 300]],
  [[830, 700], [1300, 480], [1750, 300]],
];

export function buildTerrain() {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext("2d");
  const rand = seededRandom(20261224);

  // Grass base with soft meadow patches.
  const base = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  base.addColorStop(0, "#8ec97f");
  base.addColorStop(0.55, "#79b96f");
  base.addColorStop(1, "#93c47d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(${90 + rand() * 70},${150 + rand() * 60},${70 + rand() * 40},0.20)`;
    ctx.beginPath();
    ctx.ellipse(rand() * WORLD.width, rand() * WORLD.height,
      40 + rand() * 150, 24 + rand() * 80, rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Biomes: snow north, desert north-east, mist forest north-west, sea south-west.
  biome(ctx, rand, 0, 0, WORLD.width, 430, "#eef6fb", "rgba(255,255,255,0.5)");
  biome(ctx, rand, 2250, 330, 950, 760, "#ecd29a", "rgba(222,184,110,0.45)");
  biome(ctx, rand, 0, 330, 1250, 760, "#4f7d5a", "rgba(38,84,54,0.4)");
  const sea = ctx.createLinearGradient(0, 1650, 900, WORLD.height);
  sea.addColorStop(0, "#4aa3c7");
  sea.addColorStop(1, "#1d6f9f");
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(0, 1680);
  ctx.bezierCurveTo(420, 1620, 760, 1900, 980, WORLD.height);
  ctx.lineTo(0, WORLD.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 5;
  for (let i = 0; i < 26; i++) {
    const x = rand() * 760, y = 1820 + rand() * 520;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 34, y - 9, x + 68, y);
    ctx.stroke();
  }

  // River from the snow peaks down to the sea.
  ctx.strokeStyle = "#5db4d6";
  ctx.lineCap = "round";
  ctx.lineWidth = 46;
  ctx.beginPath();
  ctx.moveTo(1780, 260);
  ctx.bezierCurveTo(1500, 700, 1850, 1050, 1400, 1450);
  ctx.bezierCurveTo(1050, 1760, 760, 1960, 560, WORLD.height);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 10;
  ctx.stroke();

  // Roads between landmarks.
  ctx.strokeStyle = "#d9bd8a";
  ctx.lineWidth = 34;
  for (const road of ROADS) {
    ctx.beginPath();
    ctx.moveTo(road[0][0], road[0][1]);
    for (const [x, y] of road.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(160,120,70,0.5)";
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 22]);
  for (const road of ROADS) {
    ctx.beginPath();
    ctx.moveTo(road[0][0], road[0][1]);
    for (const [x, y] of road.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Plaza paving and farm fields near the windmill.
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath(); ctx.arc(1600, 1250, 175, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9b183"; ctx.lineWidth = 6;
  for (const r of [60, 115, 170]) {
    ctx.beginPath(); ctx.arc(1600, 1250, r, 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? "#d9b45b" : "#b7c95e";
    ctx.save();
    ctx.translate(2050 + (i % 3) * 190, 1780 + Math.floor(i / 3) * 150);
    ctx.rotate(0.12);
    ctx.fillRect(-82, -58, 164, 116);
    ctx.restore();
  }

  // Trees and rocks scattered by biome.
  const trees = [];
  for (let i = 0; i < 620; i++) {
    const x = 60 + rand() * (WORLD.width - 120);
    const y = 380 + rand() * (WORLD.height - 460);
    if (x < 900 && y > 1750) continue;              // keep out of the sea
    if (x > 2300 && y < 1050) continue;             // keep out of the desert
    if (LANDMARKS.some((m) => Math.hypot(m.x - x, m.y - y) < 190)) continue;
    trees.push({ x, y, s: 0.5 + rand() * 0.55, dark: x < 1250 && y < 1100 });
  }
  trees.sort((a, b) => a.y - b.y);
  return { canvas, trees };
}

function biome(ctx, rand, x, y, w, h, fill, patch) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = patch;
    ctx.beginPath();
    ctx.ellipse(x + rand() * w, y + rand() * h, 30 + rand() * 90, 18 + rand() * 50, rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTree(ctx, tree) {
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath(); ctx.ellipse(tree.x, tree.y + 16 * tree.s, 24 * tree.s, 8 * tree.s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4a2b";
  ctx.fillRect(tree.x - 4 * tree.s, tree.y - 6 * tree.s, 8 * tree.s, 24 * tree.s);
  const greens = tree.dark ? ["#2d5a3d", "#38684a", "#477a55"] : ["#3e7d44", "#4c9153", "#63a862"];
  greens.forEach((green, i) => {
    ctx.fillStyle = green;
    ctx.beginPath();
    ctx.arc(tree.x + (i - 1) * 13 * tree.s, tree.y - (26 + i * 12) * tree.s,
      (25 - i * 4) * tree.s, 0, Math.PI * 2);
    ctx.fill();
  });
}

function namePlate(ctx, x, y, text, color = "#ffffff") {
  ctx.font = "600 19px system-ui, sans-serif";
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = "rgba(20,32,44,0.72)";
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 17, w, 32, 16); ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawLandmark(ctx, mark, time) {
  const { x, y } = mark;
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath(); ctx.ellipse(x, y + 44, 86, 22, 0, 0, Math.PI * 2); ctx.fill();
  if (mark.kind === "plaza") {
    ctx.fillStyle = "#cfd8dc"; ctx.beginPath(); ctx.arc(x, y, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7fc8e8"; ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#eceff1"; ctx.fillRect(x - 9, y - 74, 18, 74);
    ctx.fillStyle = "#ffd166";
    star(ctx, x, y - 92, 22, time);
    for (let i = 0; i < 8; i++) {
      const a = time * 1.6 + (i * Math.PI) / 4;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 34, y - 18 + Math.sin(a * 2) * 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mark.kind === "lighthouse") {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#e4572e" : "#ffffff";
      const w = 58 - i * 6;
      ctx.fillRect(x - w / 2, y + 12 - i * 36, w, 38);
    }
    ctx.fillStyle = "#37474f"; ctx.fillRect(x - 24, y - 162, 48, 30);
    ctx.fillStyle = "#ffe66d"; ctx.beginPath(); ctx.arc(x, y - 147, 13, 0, Math.PI * 2); ctx.fill();
    const sweep = Math.sin(time * 0.7) * 0.55;
    const grad = ctx.createRadialGradient(x, y - 147, 10, x, y - 147, 430);
    grad.addColorStop(0, "rgba(255,230,120,0.34)");
    grad.addColorStop(1, "rgba(255,230,120,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y - 147);
    ctx.arc(x, y - 147, 430, sweep - 0.16, sweep + 0.16);
    ctx.closePath(); ctx.fill();
  } else if (mark.kind === "windmill") {
    ctx.fillStyle = "#f4ead5";
    ctx.beginPath();
    ctx.moveTo(x - 52, y + 46); ctx.lineTo(x - 30, y - 96);
    ctx.lineTo(x + 30, y - 96); ctx.lineTo(x + 52, y + 46);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b5654d";
    ctx.beginPath();
    ctx.moveTo(x - 44, y - 92); ctx.lineTo(x, y - 142); ctx.lineTo(x + 44, y - 92);
    ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(x, y - 104);
    ctx.rotate(time * 0.9);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(14, -18); ctx.lineTo(96, -30); ctx.lineTo(96, 2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#8d6e63"; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#6d4c41"; ctx.fillRect(x - 15, y + 4, 30, 42);
  } else if (mark.kind === "temple") {
    ctx.fillStyle = "#90a4ae"; ctx.fillRect(x - 92, y + 22, 184, 24);
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = "#eceff1"; ctx.fillRect(x + i * 38 - 9, y - 66, 18, 92);
      ctx.fillStyle = "#b0bec5"; ctx.fillRect(x + i * 38 - 13, y - 76, 26, 12);
    }
    ctx.fillStyle = "#5e8b7e";
    ctx.beginPath();
    ctx.moveTo(x - 112, y - 74); ctx.lineTo(x, y - 138); ctx.lineTo(x + 112, y - 74);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd166"; star(ctx, x, y - 104, 15, time);
    ctx.fillStyle = "rgba(230,245,240,0.35)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(x - 130 + i * 62 + Math.sin(time + i) * 14, y + 52, 58, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mark.kind === "oasis") {
    ctx.fillStyle = "#57b8c9";
    ctx.beginPath(); ctx.ellipse(x, y + 18, 108, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath(); ctx.ellipse(x - 28, y + 6, 52, 15, -0.2, 0, Math.PI * 2); ctx.fill();
    for (const dx of [-96, -58, 72, 108]) palm(ctx, x + dx, y + 8, dx > 0 ? 1 : -1);
  } else if (mark.kind === "observatory") {
    ctx.fillStyle = "#eceff1";
    ctx.beginPath();
    ctx.moveTo(x - 120, y + 52); ctx.lineTo(x - 30, y - 66);
    ctx.lineTo(x + 30, y - 66); ctx.lineTo(x + 120, y + 52);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#546e7a"; ctx.fillRect(x - 56, y - 96, 112, 42);
    ctx.fillStyle = "#90caf9";
    ctx.beginPath(); ctx.arc(x, y - 96, 58, Math.PI, 0); ctx.fill();
    ctx.save();
    ctx.translate(x + 8, y - 118); ctx.rotate(-0.62);
    ctx.fillStyle = "#ffd166"; ctx.fillRect(0, -11, 118, 22);
    ctx.fillStyle = "#37474f"; ctx.fillRect(104, -15, 20, 30);
    ctx.restore();
    ctx.fillStyle = "#fff59d";
    for (let i = 0; i < 9; i++) {
      const sx = x - 150 + ((i * 67) % 300), sy = y - 190 + ((i * 37) % 70);
      star(ctx, sx, sy, 6 + (i % 3) * 2, time + i);
    }
  }
  namePlate(ctx, x, y + 78, mark.name, mark.color);
}

function palm(ctx, x, y, lean) {
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 12, y - 52, x + lean * 30, y - 92); ctx.stroke();
  ctx.strokeStyle = "#3e9b4f"; ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.9 + i * 0.36;
    ctx.beginPath();
    ctx.moveTo(x + lean * 30, y - 92);
    ctx.quadraticCurveTo(
      x + lean * 30 + Math.cos(a) * 44, y - 92 + Math.sin(a) * 34 - 12,
      x + lean * 30 + Math.cos(a) * 76, y - 92 + Math.sin(a) * 52 + 16);
    ctx.stroke();
  }
}

function star(ctx, x, y, r, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 1.4) * 0.18);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPerson(ctx, x, y, color, label, options = {}) {
  const bob = options.walk ? Math.abs(Math.sin(options.walk)) * 5 : Math.sin(options.time * 2 + x) * 1.6;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(x, y + 26, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak / coat.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 26 - bob);
  ctx.quadraticCurveTo(x - 20, y - 12 - bob, x, y - 22 - bob);
  ctx.quadraticCurveTo(x + 20, y - 12 - bob, x + 17, y + 26 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(x - 3, y - 14 - bob, 6, 34);
  // Head and hair.
  ctx.fillStyle = "#ffd9b3";
  ctx.beginPath(); ctx.arc(x, y - 34 - bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = options.hair ?? "#4a3226";
  ctx.beginPath(); ctx.arc(x, y - 40 - bob, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 15, y - 42 - bob, 30, 7);
  // Eyes look toward facing.
  const look = (options.face ?? 1) * 4;
  ctx.fillStyle = "#263238";
  ctx.beginPath(); ctx.arc(x - 5 + look, y - 33 - bob, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 6 + look, y - 33 - bob, 2.2, 0, Math.PI * 2); ctx.fill();
  if (label) namePlate(ctx, x, y - 72 - bob, label);
  if (options.marker) {
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", x, y - 104 - bob + Math.sin(options.time * 4) * 4);
  }
}

export function render(ctx, view, terrain, state, time) {
  const camX = clamp(state.player.x - view.width / 2, 0, WORLD.width - view.width);
  const camY = clamp(state.player.y - view.height / 2, 0, WORLD.height - view.height);
  ctx.clearRect(0, 0, view.width, view.height);
  ctx.drawImage(terrain.canvas, camX, camY, view.width, view.height, 0, 0, view.width, view.height);
  ctx.save();
  ctx.translate(-camX, -camY);

  // Golden route to the current objective.
  const target = questTarget(state);
  if (target && !state.finished) {
    ctx.strokeStyle = "rgba(255,209,102,0.95)";
    ctx.lineWidth = 6;
    ctx.setLineDash([16, 14]);
    ctx.lineDashOffset = -time * 46;
    ctx.beginPath();
    ctx.moveTo(state.player.x, state.player.y);
    ctx.quadraticCurveTo(
      (state.player.x + target.x) / 2, Math.min(state.player.y, target.y) - 90,
      target.x, target.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = 26 + Math.sin(time * 4) * 7;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(target.x, target.y, pulse, 0, Math.PI * 2); ctx.stroke();
    const beam = ctx.createLinearGradient(0, target.y - 240, 0, target.y);
    beam.addColorStop(0, "rgba(255,209,102,0)");
    beam.addColorStop(1, "rgba(255,209,102,0.45)");
    ctx.fillStyle = beam;
    ctx.fillRect(target.x - 15, target.y - 240, 30, 240);
  }

  for (const tree of terrain.trees) {
    if (tree.x > camX - 70 && tree.x < camX + view.width + 70 &&
        tree.y > camY - 90 && tree.y < camY + view.height + 70) drawTree(ctx, tree);
  }
  for (const mark of LANDMARKS) drawLandmark(ctx, mark, time);

  // Shards float and glow until collected.
  SHARDS.forEach((shard, i) => {
    if (state.shardsTaken.has(i)) return;
    const y = shard.y + Math.sin(time * 2.6 + i * 1.7) * 8;
    const glow = ctx.createRadialGradient(shard.x, y, 2, shard.x, y, 52);
    glow.addColorStop(0, "rgba(255,230,109,0.8)");
    glow.addColorStop(1, "rgba(255,230,109,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(shard.x, y, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe66d";
    star(ctx, shard.x, y, 24, time + i);
  });

  const quest = QUESTS[state.quest];
  for (const npc of NPCS) {
    drawPerson(ctx, npc.x, npc.y, npc.color, npc.name,
      { time, marker: quest?.npc === npc.id, face: npc.x < state.player.x ? 1 : -1 });
  }
  drawPerson(ctx, state.player.x, state.player.y, "#2a6fdb", "旅人",
    { time, walk: state.player.walk, face: state.player.face, hair: "#263238" });

  for (const particle of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, particle.life));
    ctx.fillStyle = particle.color;
    ctx.beginPath(); ctx.arc(particle.x, particle.y, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawHud(ctx, view, terrain, state, time, target);
  vignette(ctx, view);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(16,30,44,0.78)";
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
}

function drawHud(ctx, view, terrain, state, time, target) {
  // Title + progress, top-left.
  panel(ctx, 18, 16, 330, 104);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText("星辉大陆", 38, 56);
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 17px system-ui, sans-serif";
  const elapsed = state.finished ? state.finishTime
    : (performance.now() - state.startedAt) / 1000;
  ctx.fillText(
    `碎片 ${state.shardCount}/5 · 地标 ${state.discovered.size}/6 · ${formatTime(elapsed)}`,
    38, 86);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath(); ctx.roundRect(38, 98, 290, 9, 5); ctx.fill();
  ctx.fillStyle = "#06d6a0";
  ctx.beginPath();
  ctx.roundRect(38, 98, 290 * Math.min(1, state.quest / QUESTS.length), 9, 5);
  ctx.fill();

  // Quest chain, top-right.
  const qw = 318, qx = view.width - qw - 18;
  panel(ctx, qx, 16, qw, 218);
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 20px system-ui, sans-serif";
  ctx.fillText("主线任务", qx + 20, 48);
  QUESTS.forEach((quest, i) => {
    const y = 78 + i * 26;
    const done = i < state.quest || state.finished;
    const current = i === state.quest && !state.finished;
    ctx.fillStyle = done ? "#06d6a0" : current ? "#ffffff" : "rgba(255,255,255,0.45)";
    ctx.font = `${current ? "800" : "600"} 17px system-ui, sans-serif`;
    ctx.fillText(`${done ? "✓" : current ? "▶" : "·"} ${quest.title}`, qx + 20, y);
  });
  const quest = QUESTS[state.quest];
  if (quest && !state.finished) {
    const dist = target
      ? Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10)
      : 0;
    ctx.fillStyle = "#ffe9a8";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText(`${quest.hint} · ${dist}m`, qx + 20, 226);
  }

  // Controls, bottom-left.
  panel(ctx, 18, view.height - 58, 470, 42);
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText("WASD 移动 · Shift 疾跑 · E 互动 · M 声音", 36, view.height - 31);

  drawMinimap(ctx, view, terrain, state, time, target);

  // Toast and dialog.
  const now = performance.now();
  if (state.toast && now < state.toast.until) {
    ctx.font = "800 24px system-ui, sans-serif";
    const w = ctx.measureText(state.toast.text).width + 52;
    panel(ctx, (view.width - w) / 2, 26, w, 52);
    ctx.fillStyle = "#ffe9a8"; ctx.textAlign = "center";
    ctx.fillText(state.toast.text, view.width / 2, 61);
    ctx.textAlign = "left";
  }
  if (state.dialog && now < state.dialog.until) {
    const w = Math.min(760, view.width - 80);
    panel(ctx, (view.width - w) / 2, view.height - 168, w, 92);
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(state.dialog.name, (view.width - w) / 2 + 24, view.height - 132);
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 19px system-ui, sans-serif";
    ctx.fillText(state.dialog.line, (view.width - w) / 2 + 24, view.height - 100);
  }
  if (state.finished) {
    ctx.fillStyle = "rgba(10,22,38,0.55)";
    ctx.fillRect(0, 0, view.width, view.height);
    panel(ctx, view.width / 2 - 300, view.height / 2 - 120, 600, 240);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 46px system-ui, sans-serif";
    ctx.fillText("星图点亮！", view.width / 2, view.height / 2 - 38);
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.fillText(
      `用时 ${formatTime(state.finishTime)} · 到访地标 ${state.discovered.size}/6`,
      view.width / 2, view.height / 2 + 12);
    ctx.font = "600 18px system-ui, sans-serif";
    ctx.fillText("按 R 重新开始", view.width / 2, view.height / 2 + 58);
    ctx.textAlign = "left";
  }
}

function drawMinimap(ctx, view, terrain, state, time, target) {
  const w = 288, h = 216, x = view.width - w - 18, y = view.height - h - 16;
  panel(ctx, x - 8, y - 8, w + 16, h + 16);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  ctx.drawImage(terrain.canvas, x, y, w, h);
  const sx = (wx) => x + (wx / WORLD.width) * w;
  const sy = (wy) => y + (wy / WORLD.height) * h;
  for (const mark of LANDMARKS) {
    ctx.fillStyle = state.discovered.has(mark.id) ? "#ffd166" : "rgba(255,255,255,0.75)";
    ctx.beginPath(); ctx.arc(sx(mark.x), sy(mark.y), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(20,32,44,0.7)"; ctx.lineWidth = 1.5; ctx.stroke();
  }
  SHARDS.forEach((shard, i) => {
    if (state.shardsTaken.has(i)) return;
    ctx.fillStyle = "#ffe66d";
    star(ctx, sx(shard.x), sy(shard.y), 6, time + i);
  });
  if (target && !state.finished) {
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx(target.x), sy(target.y), 9 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#2a6fdb";
  ctx.beginPath(); ctx.arc(sx(state.player.x), sy(state.player.y), 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText("大陆地图", x + 10, y + 22);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function vignette(ctx, view) {
  const grad = ctx.createRadialGradient(
    view.width / 2, view.height / 2, view.height * 0.42,
    view.width / 2, view.height / 2, view.height * 0.95);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(8,20,32,0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, view.width, view.height);
}
