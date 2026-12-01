import { CH, CW } from "../crane/craneMath.js";

const RIBS = [];
for (let x = 10; x < CW - 8; x += 9) RIBS.push(x);

// The corrugated side of a container, with an optional name plate.
function Face({ color, label, number }) {
  return (
    <>
      <rect className="shell" width={CW} height={CH} fill={color} />
      {RIBS.map((x) => <line key={x} className="rib" x1={x} y1="6" x2={x} y2={CH - 6} />)}
      <rect className="rail" width={CW} height="5" />
      <rect className="rail" y={CH - 5} width={CW} height="5" />
      {label && (
        <>
          <rect className="plate" x="16" y={CH / 2 - 15} width={CW - 32} height="30" rx="3" />
          <text className="clabel" x={CW / 2} y={CH / 2 + 6} textAnchor="middle">{label}</text>
        </>
      )}
      <text className="cnum" x="9" y={CH - 8}>{number}</text>
    </>
  );
}

// One container. Its position comes in as props, so the scene decides where it is.
export default function Box({ id, x, y, color, label, number, title, open, decor, transition, onClick }) {
  return (
    <g
      className={decor ? "box" : "box clickable"}
      style={{ transform: `translate(${x}px, ${y}px)`, transition }}
      onClick={decor ? undefined : onClick}
    >
      {!decor && <title>{`Open ${title}`}</title>}
      {decor ? (
        <Face color={color} number={number} />
      ) : (
        <>
          <clipPath id={`clip-${id}`}>
            <rect width={CW} height={CH} />
          </clipPath>
          <g clipPath={`url(#clip-${id})`}>
            <rect className="interior" width={CW} height={CH} />
            <path className="shelf" d={`M10 ${CH * 0.45} H${CW - 10} M10 ${CH * 0.75} H${CW - 10}`} />
            {/* the front panel rolls up like a door when the container is opened */}
            <g className="door" style={open ? { transform: `translateY(${-CH * 0.84}px)` } : undefined}>
              <Face color={color} label={label} number={number} />
            </g>
          </g>
        </>
      )}
      {[[0, 0], [CW - 8, 0], [0, CH - 8], [CW - 8, CH - 8]].map(([cx, cy]) => (
        <rect key={`${cx}-${cy}`} className="cast" x={cx} y={cy} width="8" height="8" />
      ))}
    </g>
  );
}
