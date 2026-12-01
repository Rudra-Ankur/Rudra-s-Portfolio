// Geometry and planning for the crane. No React in here, so it can be tested on its own.
// All numbers are in SVG units (the scene is 1000 x 520).
export const VIEW = { w: 1000, h: 520 };
export const GROUND = 410;       // top of the quay
export const CW = 150;           // container width
export const CH = 60;            // container height
export const BEAM_BOTTOM = 86;   // underside of the crane beam
export const SPREADER = 10;      // height of the frame that grips a container
export const LIFT = 100;         // cable length used when travelling (clears 2-high stacks)
export const START = { x: 500, len: LIFT };

export const DROP = { x: 770, y: GROUND - 18 - CH };   // on the trailer at the dock
export const SLOTS = {
  about:    { x: 60,  y: GROUND - CH },
  projects: { x: 230, y: GROUND - 2 * CH },             // sits on top of a decor container
  skills:   { x: 400, y: GROUND - CH },
  contact:  { x: 570, y: GROUND - 2 * CH },
};
export const POS = { ...SLOTS, drop: DROP };

export const CONTAINERS = [
  { id: "about",    title: "About me", label: "ABOUT ME", color: "#B3382C", number: "RAKU 204518 7" },
  { id: "projects", title: "Projects", label: "PROJECTS", color: "#1F63AE", number: "RAKU 310226 4" },
  { id: "skills",   title: "Skills",   label: "SKILLS",   color: "#2A7A3B", number: "RAKU 118842 0" },
  { id: "contact",  title: "Contact",  label: "CONTACT",  color: "#9A5B00", number: "RAKU 527031 9" },
];

// Containers that only decorate the yard.
export const DECOR = [
  { x: 230, y: GROUND - CH, color: "#566678", number: "MSKU 774120 3" },
  { x: 570, y: GROUND - CH, color: "#6A4C87", number: "TGHU 905512 6" },
];

export const centerX = (p) => p.x + CW / 2;
export const lenFor = (p) => p.y - BEAM_BOTTOM - SPREADER;                 // cable length that puts a container at p
export const hookedAt = (tx, len) => ({ x: tx - CW / 2, y: BEAM_BOTTOM + len + SPREADER });

const moveMs = (a, b) => Math.round(Math.min(1200, 400 + Math.abs(a - b) * 0.8));
const lowerMs = (a, b) => Math.round(Math.min(900, 300 + Math.abs(a - b) * 1.7));

// Steps to carry container `id` from POS[fromKey] to POS[toKey]. The scene runs them one by one.
export function planTransfer(id, fromKey, toKey, current) {
  const from = POS[fromKey], to = POS[toKey];
  const steps = [];
  let tx = current.x, len = current.len;
  const move = (x) => { if (Math.abs(x - tx) > 0.5) steps.push({ kind: "move", x, ms: moveMs(tx, x) }); tx = x; };
  const lower = (l) => { if (Math.abs(l - len) > 0.5) steps.push({ kind: "lower", len: l, ms: lowerMs(len, l) }); len = l; };
  lower(LIFT);                     // never travel with a low hook
  move(centerX(from)); lower(lenFor(from));
  steps.push({ kind: "hook", id });
  lower(LIFT); move(centerX(to)); lower(lenFor(to));
  steps.push({ kind: "release", id, where: toKey });
  lower(LIFT);
  return { steps, end: { x: tx, len } };
}
