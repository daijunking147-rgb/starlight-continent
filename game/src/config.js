// Starlight Continent — world data: landmarks, people, shards and the quest chain.
// Everything here is plain data so the renderer and the simulation share one map.

export const WORLD = { width: 3200, height: 2400 };

export const LANDMARKS = [
  { id: "plaza", name: "星辉广场", x: 1600, y: 1250, kind: "plaza", color: "#f2c14e" },
  { id: "lighthouse", name: "海港灯塔", x: 620, y: 1850, kind: "lighthouse", color: "#e4572e" },
  { id: "windmill", name: "风车丘陵", x: 2350, y: 1650, kind: "windmill", color: "#7fb069" },
  { id: "temple", name: "雾林神殿", x: 760, y: 620, kind: "temple", color: "#5e8b7e" },
  { id: "oasis", name: "沙漠绿洲", x: 2620, y: 640, kind: "oasis", color: "#e9c46a" },
  { id: "observatory", name: "雪山观星台", x: 1750, y: 300, kind: "observatory", color: "#a8dadc" },
];

export const NPCS = [
  { id: "guide", name: "向导小满", x: 1660, y: 1180, color: "#ef476f",
    line: "欢迎来到星辉大陆！星图熄灭了，先去海港灯塔找老周吧。" },
  { id: "keeper", name: "守塔人老周", x: 700, y: 1780, color: "#118ab2",
    line: "灯塔的光照不亮星图了。集齐 5 枚星辉碎片，它们散落在大陆上。" },
  { id: "miller", name: "磨坊主阿穗", x: 2280, y: 1580, color: "#06d6a0",
    line: "风车转得正欢！带着碎片去雾林神殿，祭司岚会告诉你下一步。" },
  { id: "priest", name: "祭司岚", x: 830, y: 700, color: "#9b5de5",
    line: "碎片齐了。北上雪山观星台，把它们放进星盘，点亮星图。" },
];

export const SHARDS = [
  { x: 1250, y: 1450 }, { x: 950, y: 1650 }, { x: 1900, y: 1400 },
  { x: 2100, y: 1100 }, { x: 1150, y: 950 },
];

// Each quest: where the golden route leads, and what finishes it.
export const QUESTS = [
  { title: "初到星辉广场", hint: "与向导小满对话 (E)", target: { x: 1660, y: 1180 }, npc: "guide" },
  { title: "海港的灯光", hint: "前往海港灯塔找老周 (E)", target: { x: 700, y: 1780 }, npc: "keeper" },
  { title: "收集星辉碎片", hint: "集齐 5 枚星辉碎片", target: null, shards: 5 },
  { title: "风车丘陵的风", hint: "去风车丘陵找阿穗 (E)", target: { x: 2280, y: 1580 }, npc: "miller" },
  { title: "雾林神殿", hint: "去雾林神殿找祭司岚 (E)", target: { x: 830, y: 700 }, npc: "priest" },
  { title: "点亮星图", hint: "登上雪山观星台，按 E 放入碎片", target: { x: 1750, y: 300 }, landmark: "observatory" },
];

export const SHOT_SCENES = {
  plaza:    { x: 1520, y: 1330, quest: 0, shards: 0, found: ["plaza"] },
  lighthouse:{ x: 760, y: 1720, quest: 2, shards: 2, found: ["plaza", "lighthouse"] },
  windmill: { x: 2220, y: 1720, quest: 3, shards: 5, found: ["plaza", "lighthouse", "windmill"] },
  temple:   { x: 900, y: 760, quest: 4, shards: 5, found: ["plaza", "lighthouse", "windmill", "temple"] },
};
