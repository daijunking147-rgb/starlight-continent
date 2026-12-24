// Simulation: player movement, shard pickup, landmark discovery and quest progress.
import { WORLD, LANDMARKS, NPCS, SHARDS, QUESTS } from "./config.js";

export function createState(scene) {
  return {
    player: { x: scene?.x ?? 1600, y: scene?.y ?? 1380, vx: 0, vy: 0, face: 1, walk: 0 },
    quest: scene?.quest ?? 0,
    shardsTaken: new Set(),
    shardCount: scene?.shards ?? 0,
    discovered: new Set(scene?.found ?? []),
    toast: null,
    dialog: null,
    finished: false,
    finishTime: 0,
    startedAt: performance.now(),
    particles: [],
    muted: false,
  };
}

export function questTarget(state) {
  const quest = QUESTS[state.quest];
  if (!quest) return null;
  if (quest.target) return quest.target;
  // Shard hunt: route to the nearest shard still on the ground.
  let best = null, bestDist = Infinity;
  SHARDS.forEach((shard, i) => {
    if (state.shardsTaken.has(i)) return;
    const d = Math.hypot(shard.x - state.player.x, shard.y - state.player.y);
    if (d < bestDist) { bestDist = d; best = shard; }
  });
  return best;
}

function advance(state, message) {
  state.quest += 1;
  state.toast = { text: message, until: performance.now() + 3600 };
  burst(state, state.player.x, state.player.y - 30, "#ffd166", 26);
}

export function burst(state, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      life: 0.9 + Math.random() * 0.6, color,
    });
  }
}

export function update(state, input, dt, beep) {
  const p = state.player;
  const axis = input.axis();
  const speed = input.sprint() ? 340 : 215;
  p.vx += (axis.x * speed - p.vx) * Math.min(1, dt * 10);
  p.vy += (axis.y * speed - p.vy) * Math.min(1, dt * 10);
  p.x = Math.max(40, Math.min(WORLD.width - 40, p.x + p.vx * dt));
  p.y = Math.max(40, Math.min(WORLD.height - 40, p.y + p.vy * dt));
  if (axis.moving) {
    p.walk += dt * (input.sprint() ? 13 : 9);
    if (axis.x !== 0) p.face = Math.sign(axis.x);
  }
  if (input.consume("m")) state.muted = !state.muted;

  // Shard pickup.
  SHARDS.forEach((shard, i) => {
    if (state.shardsTaken.has(i)) return;
    if (Math.hypot(shard.x - p.x, shard.y - p.y) < 46) {
      state.shardsTaken.add(i);
      state.shardCount += 1;
      burst(state, shard.x, shard.y, "#ffe66d", 18);
      beep(880 + state.shardCount * 90);
      state.toast = { text: `获得星辉碎片 ${state.shardCount} / 5`, until: performance.now() + 2400 };
      const quest = QUESTS[state.quest];
      if (quest?.shards && state.shardCount >= quest.shards) {
        advance(state, "碎片集齐！去风车丘陵找阿穗");
      }
    }
  });

  // Landmark discovery.
  for (const mark of LANDMARKS) {
    if (!state.discovered.has(mark.id) &&
        Math.hypot(mark.x - p.x, mark.y - p.y) < 190) {
      state.discovered.add(mark.id);
      state.toast = { text: `发现地标 · ${mark.name}`, until: performance.now() + 3000 };
      beep(660);
    }
  }

  // Interaction: talk to the quest NPC, or light the star chart at the end.
  if (input.consume("e") && !state.finished) {
    const quest = QUESTS[state.quest];
    if (quest?.npc) {
      const npc = NPCS.find((n) => n.id === quest.npc);
      if (npc && Math.hypot(npc.x - p.x, npc.y - p.y) < 110) {
        state.dialog = { name: npc.name, line: npc.line, until: performance.now() + 5200 };
        beep(520);
        advance(state, `任务更新 · ${QUESTS[state.quest]?.title ?? ""}`);
      }
    } else if (quest?.landmark) {
      const mark = LANDMARKS.find((m) => m.id === quest.landmark);
      if (mark && Math.hypot(mark.x - p.x, mark.y - p.y) < 150) {
        state.finished = true;
        state.finishTime = (performance.now() - state.startedAt) / 1000;
        burst(state, mark.x, mark.y - 60, "#a8dadc", 90);
        burst(state, p.x, p.y - 40, "#ffd166", 60);
        beep(1046);
      }
    }
  }
  if (state.finished && input.consume("r")) location.reload();

  // Particles drift and fade.
  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 190 * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
}
