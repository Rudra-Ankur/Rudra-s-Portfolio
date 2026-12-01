import { useEffect, useRef, useState } from "react";
import Box from "./Box.jsx";
import InfoPanel from "./InfoPanel.jsx";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion.js";
import {
  BEAM_BOTTOM, CONTAINERS, CW, DECOR, DROP, GROUND, POS, SPREADER, START, VIEW, hookedAt, planTransfer,
} from "../crane/craneMath.js";

const EASE = "cubic-bezier(.45,.05,.3,1)";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Static scenery ---------------------------------------------------------------
const CITY = [[90, 36, 70], [130, 28, 110], [162, 40, 60], [210, 30, 95], [300, 44, 75], [350, 30, 120], [640, 38, 85],
              [684, 30, 105], [720, 46, 65], [790, 32, 100], [830, 38, 80], [880, 28, 118], [915, 34, 70]];
const STARS = [[120, 40], [260, 90], [420, 30], [610, 70], [760, 36], [940, 110], [60, 130], [540, 140]];

function Leg({ x }) {
  const pts = [];
  for (let i = 0, y = GROUND; y > 100; i++, y -= 32) pts.push(`${x + (i % 2 ? 0 : 26)},${y}`);
  return (
    <g>
      <rect className="crane" x={x} y="66" width="6" height={GROUND - 66} />
      <rect className="crane" x={x + 24} y="66" width="6" height={GROUND - 66} />
      <polyline className="truss" points={pts.join(" ")} />
      <rect className="crane-dark" x={x - 4} y={GROUND - 6} width="38" height="6" />
    </g>
  );
}

const beamTruss = [];
for (let i = 0, x = 20; x <= 980; i++, x += 15) beamTruss.push(`${x},${i % 2 ? 102 : 86}`);
const waveD = "M-40 488 q10 -6 20 0" + " t20 0".repeat(56);

export default function PortScene() {
  const reduced = usePrefersReducedMotion();
  const speed = useRef(1);
  speed.current = reduced ? 0 : 1;              // 0 makes the crane jump instead of animate

  // What the scene is showing right now (these drive the drawing).
  const [tx, setTx] = useState(START.x);        // trolley position along the beam
  const [len, setLen] = useState(START.len);    // cable length
  const [dur, setDur] = useState(0);            // transition time for the current step, in ms
  const [carry, setCarry] = useState(null);     // id of the container hanging on the hook
  const [loc, setLoc] = useState(() => Object.fromEntries(CONTAINERS.map((c) => [c.id, c.id])));
  const [opened, setOpened] = useState(null);   // container whose door is open
  const [shown, setShown] = useState(null);     // container whose info is displayed
  const [status, setStatus] = useState("");

  // Bookkeeping that must not trigger a redraw.
  const wanted = useRef(null);                  // what the visitor last asked for
  const dock = useRef(null);                    // what is at the dock right now
  const running = useRef(false);
  const alive = useRef(true);
  const at = useRef({ x: START.x, len: START.len });

  const titleOf = (id) => CONTAINERS.find((c) => c.id === id).title;

  // Run a plan one step at a time. Setting state starts a CSS transition; we then wait for it to finish.
  async function runPlan(plan) {
    for (const s of plan.steps) {
      if (!alive.current) return;
      const f = speed.current;
      if (s.kind === "move") {
        setDur(s.ms * f); setTx(s.x); at.current.x = s.x;
        await sleep(s.ms * f + 40 * f);
      } else if (s.kind === "lower") {
        setDur(s.ms * f); setLen(s.len); at.current.len = s.len;
        await sleep(s.ms * f + 40 * f);
      } else if (s.kind === "hook") {
        setCarry(s.id);
        await sleep(220 * f);
      } else if (s.kind === "release") {
        setCarry(null);
        setLoc((l) => ({ ...l, [s.id]: s.where }));
        await sleep(220 * f);
      }
    }
  }

  async function deliver(id) {
    setStatus(`Crane is fetching "${titleOf(id)}"...`);
    await runPlan(planTransfer(id, id, "drop", at.current));
    if (!alive.current) return;
    dock.current = id;
    setShown(id);
    setOpened(id);
    setStatus(`"${titleOf(id)}" delivered to the dock.`);
  }

  async function putBack() {
    const id = dock.current;
    setShown(null);
    setOpened(null);
    setStatus(`Putting "${titleOf(id)}" back...`);
    await sleep(600 * speed.current);           // let the door close first
    await runPlan(planTransfer(id, "drop", id, at.current));
    if (!alive.current) return;
    dock.current = null;
    setStatus("");
  }

  // Keeps going until the dock holds what the visitor asked for.
  async function kick() {
    if (running.current) return;
    running.current = true;
    while (alive.current && dock.current !== wanted.current) {
      if (dock.current) await putBack();
      else await deliver(wanted.current);
    }
    running.current = false;
  }

  function request(id) {
    wanted.current = wanted.current === id ? null : id;   // clicking the open one again puts it back
    kick();
  }

  // Greet the visitor: the crane brings "About me" first.
  useEffect(() => {
    alive.current = true;
    const t = setTimeout(() => request("about"), 900);
    return () => { clearTimeout(t); alive.current = false; };
  }, []);

  const transition = `transform ${dur}ms ${EASE}`;
  const move = (x, y) => ({ transform: `translate(${x}px, ${y}px)`, transition });

  return (
    <>
      <div className="stage">
        <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="sky-top" />
              <stop offset="1" className="sky-bottom" />
            </linearGradient>
            <clipPath id="below-beam"><rect x="0" y={BEAM_BOTTOM} width={VIEW.w} height={VIEW.h} /></clipPath>
            <pattern id="hazard" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="8" height="16" className="crane" />
              <rect x="8" width="8" height="16" className="crane-dark" />
            </pattern>
          </defs>

          {/* sky, sun/moon, skyline */}
          <rect width={VIEW.w} height={VIEW.h} fill="url(#sky)" />
          {STARS.map(([x, y]) => <circle key={`${x}-${y}`} className="stars" cx={x} cy={y} r="1.6" />)}
          <circle className="sun" cx="860" cy="170" r="30" />
          {CITY.map(([x, w, h]) => <rect key={x} className="city" x={x} y={GROUND - h} width={w} height={h} />)}

          {/* water and quay */}
          <rect className="water" y="470" width={VIEW.w} height="50" />
          <g className="waves"><path className="wave" d={waveD} /><path className="wave" d={waveD} transform="translate(0 16)" /></g>
          <rect className="quay" y={GROUND} width={VIEW.w} height="60" />
          <rect className="quay-edge" y="466" width={VIEW.w} height="4" />
          <rect x="740" y={GROUND} width="210" height="8" fill="url(#hazard)" />

          {/* trailer at the dock */}
          <g>
            {[820, 852, 884].map((x) => <circle key={x} className="crane-dark" cx={x} cy={GROUND - 11} r="11" />)}
            <rect className="crane-dark" x="748" y={GROUND - 18} width="196" height="8" />
            <rect className="crane-dark" x="758" y={GROUND - 10} width="6" height="10" />
          </g>

          {/* decor containers, then the four you can click */}
          {DECOR.map((d, i) => (
            <Box key={`decor-${i}`} id={`decor-${i}`} decor x={d.x} y={d.y} color={d.color} number={d.number} transition={transition} />
          ))}
          {CONTAINERS.map((c) => {
            const p = carry === c.id ? hookedAt(tx, len) : POS[loc[c.id]];   // on the hook, or at its spot
            return (
              <Box key={c.id} {...c} x={p.x} y={p.y} open={opened === c.id} transition={transition} onClick={() => request(c.id)} />
            );
          })}

          {/* the crane: legs, beam, trolley, cable and spreader */}
          <Leg x={28} />
          <Leg x={942} />
          <rect className="crane" x="20" y="66" width="960" height="20" />
          <polyline className="truss" points={beamTruss.join(" ")} />
          <rect className="crane-dark" x="36" y="46" width="64" height="20" rx="2" />
          <circle className="beacon" cx="31" cy="58" r="4" />
          <g style={move(tx, 0)}>
            <rect className="trolley" x="-28" y="60" width="56" height="26" rx="3" />
            <circle className="wheel" cx="-16" cy="88" r="4" />
            <circle className="wheel" cx="16" cy="88" r="4" />
          </g>
          <g clipPath="url(#below-beam)">
            <g style={move(tx, BEAM_BOTTOM + len)}>
              <rect className="cable" x="-1.5" y="-700" width="3" height="700" />
              <rect className="spreader" x={-CW / 2 + 6} y="0" width={CW - 12} height={SPREADER} rx="2" />
              <rect className="lock" x={-CW / 2 + 6} y="0" width="8" height={SPREADER + 4} />
              <rect className="lock" x={CW / 2 - 14} y="0" width="8" height={SPREADER + 4} />
            </g>
          </g>
          <text className="dock-text" x={DROP.x + CW / 2} y={GROUND + 38} textAnchor="middle">DOCK</text>
        </svg>
      </div>

      {/* keyboard and screen-reader friendly controls (the scene itself is mouse-only decoration) */}
      <div className="dock-buttons" role="group" aria-label="Choose a container">
        {CONTAINERS.map((c) => (
          <button key={c.id} className="tag" style={{ "--c": c.color }} aria-pressed={shown === c.id} onClick={() => request(c.id)}>
            {c.title}
          </button>
        ))}
      </div>
      <p className="status" role="status">{status}</p>

      <InfoPanel id={shown} />
    </>
  );
}
