import { SLOTS, DROP, POS, DECOR, CONTAINERS, CH, CW, GROUND, LIFT, START, centerX, lenFor, hookedAt, planTransfer } from "./src/crane/craneMath.js";
let n = 0; const ok = (c, m) => { if (!c) { console.log("FAIL:", m); process.exit(1); } n++; };

// 1. hooking at a spot puts the container exactly where it already is (no jump)
for (const [k, p] of Object.entries(POS)) {
  const h = hookedAt(centerX(p), lenFor(p));
  ok(Math.abs(h.x - p.x) < 1e-9 && Math.abs(h.y - p.y) < 1e-9, `aligned at ${k}`);
  ok(lenFor(p) > 0, `positive cable length at ${k}`);
}
// 2. travelling height clears every static container
const tops = [...Object.values(SLOTS), ...DECOR].map((p) => p.y);
const travelBottom = hookedAt(500, LIFT).y + CH;
ok(travelBottom <= Math.min(...tops) - 10, `travel clearance ${Math.min(...tops) - travelBottom}`);
// 3. every transfer: horizontal moves only happen with the hook raised; carried stuff never overlaps
let longest = 0;
for (const c of CONTAINERS) for (const [a, b] of [[c.id, "drop"], ["drop", c.id]]) {
  const plan = planTransfer(c.id, a, b, { x: START.x, len: START.len });
  let len = START.len, tx = START.x, carrying = false, total = 0;
  for (const s of plan.steps) {
    if (s.kind === "move") { ok(len <= LIFT + 0.5, `raised before moving (${a}->${b})`); tx = s.x; total += s.ms; }
    if (s.kind === "lower") { len = s.len; total += s.ms; }
    if (s.kind === "hook") { const h = hookedAt(tx, len), p = POS[a]; ok(Math.abs(h.x - p.x) < 1 && Math.abs(h.y - p.y) < 1, "hook lines up"); carrying = true; }
    if (s.kind === "release") { const h = hookedAt(tx, len), p = POS[b]; ok(Math.abs(h.x - p.x) < 1 && Math.abs(h.y - p.y) < 1, "release lines up"); carrying = false; }
  }
  ok(!carrying && Math.abs(len - LIFT) < 1, "ends raised and empty");
  longest = Math.max(longest, total);
}
// 4. everything fits in the scene
for (const p of [...Object.values(POS), ...DECOR]) ok(p.x >= 70 - 10 && p.x + CW <= 960 && p.y + CH <= GROUND, "inside scene");
console.log(`crane maths: ${n} checks passed; longest single transfer ${(longest / 1000).toFixed(1)} s`);
