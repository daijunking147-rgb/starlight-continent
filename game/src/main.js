// Boot: canvas sizing, the game loop, tiny WebAudio beeps and screenshot scenes.
import { SHOT_SCENES } from "./config.js";
import { createInput } from "./input.js";
import { createState, update } from "./world.js";
import { buildTerrain, render } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const view = { width: 1280, height: 800 };

function resize() {
  const scale = Math.min(innerWidth / view.width, innerHeight / view.height);
  canvas.width = view.width;
  canvas.height = view.height;
  canvas.style.width = `${Math.floor(view.width * scale)}px`;
  canvas.style.height = `${Math.floor(view.height * scale)}px`;
}
addEventListener("resize", resize);
resize();

const params = new URLSearchParams(location.search);
const scene = SHOT_SCENES[params.get("shot")] ?? null;
const state = createState(scene);
document.title = "星辉大陆 Starlight Continent";
if (!scene) {
  // Opening hint: point a new player at the golden route and the first quest giver.
  state.toast = { text: "沿金色路线出发，先去广场找守望者聊聊", until: performance.now() + 6000 };
}
if (scene) {
  // Screenshot scenes start with the matching shards already collected.
  for (let i = 0; i < scene.shards; i++) state.shardsTaken.add(i);
  state.toast = { text: "跟随金色路线，探索星辉大陆", until: performance.now() + 60000 };
}

const input = createInput();
const terrain = buildTerrain();

let audio = null;
function beep(freq) {
  if (state.muted || scene) return;
  try {
    audio ??= new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.28);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.3);
  } catch { /* sound is optional */ }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!scene) update(state, input, dt, beep);
  input.endFrame();
  render(ctx, view, terrain, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
