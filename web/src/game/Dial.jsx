import { useEffect, useRef, useState } from 'react';

/* ── Geometry (from design, 800x442 viewBox) ─────────── */
const CX = 400, CY = 430;
const R_OUTER = 374;   // tip of scalloped teeth
const R_RIM_O = 354;   // outer edge of navy band
const R_RIM_I = 322;   // inner edge of navy band
const R_ZON   = 308;   // scoring zone outer radius
const R_HUB   = 72;    // inner hub radius
const R_NDL   = 290;   // needle tip radius

/* ── Zone definitions (relative to target centre, in design degrees) ── */
const ZONES = [
  { from: -80, to: -62, pts: 1, fill: '#54D4FF', dark: '#0878A5' },
  { from: -62, to: -42, pts: 2, fill: '#FFD43B', dark: '#906800' },
  { from: -42, to: -22, pts: 3, fill: '#FF7C40', dark: '#A04010' },
  { from: -22, to:  22, pts: 4, fill: '#FF3B72', dark: '#A01045' },
  { from:  22, to:  42, pts: 3, fill: '#FF7C40', dark: '#A04010' },
  { from:  42, to:  62, pts: 2, fill: '#FFD43B', dark: '#906800' },
  { from:  62, to:  80, pts: 1, fill: '#54D4FF', dark: '#0878A5' },
  { from:  80, to:  90, pts: 0, fill: '#C5C0B5', dark: '#807868' },
  { from: -90, to: -80, pts: 0, fill: '#C5C0B5', dark: '#807868' },
];

const d2r = d => d * Math.PI / 180;
const f   = n => n.toFixed(2);

function spt(ang, r) {
  return { x: CX + r * Math.sin(d2r(ang)), y: CY - r * Math.cos(d2r(ang)) };
}

/* Donut wedge from angle a1→a2, inner r1 → outer r2 */
function wedge(r1, r2, a1, a2) {
  const o1 = spt(a1, r2), o2 = spt(a2, r2), i2 = spt(a2, r1), i1 = spt(a1, r1);
  const lg = (Math.abs(a2 - a1) > 180) ? 1 : 0;
  return `M${f(o1.x)},${f(o1.y)} A${r2},${r2} 0 ${lg} 0 ${f(o2.x)},${f(o2.y)}` +
         ` L${f(i2.x)},${f(i2.y)} A${r1},${r1} 0 ${lg} 1 ${f(i1.x)},${f(i1.y)}Z`;
}

/* Convert between props (0-180) and SVG design angles (-90 to +90) */
const toDesign = v => v - 90;
const fromDesign = v => v + 90;

/* ── Props ──────────────────────────────────────────────
 *   value: needle position in 0-180 (90 = up)
 *   target: target position in 0-180
 *   onChange: reports needle in 0-180
 *   showZones: true when zones should be visible (host view)
 *   showReveal: true when target + zone highlights should be shown
 *   poleL, poleR: concept pole labels
 *   disabled: disables dragging
 */
export function Dial({ value = 90, target = null, onChange, showZones = false, showReveal = false, poleL = '', poleR = '', disabled = false }) {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const cx_ = e.touches ? e.touches[0].clientX : e.clientX;
      const cy_ = e.touches ? e.touches[0].clientY : e.clientY;
      const sx = 800 / rect.width, sy = 442 / rect.height;
      const dx = (cx_ - rect.left) * sx - CX;
      const dy = (cy_ - rect.top) * sy - CY;
      let ang = Math.atan2(dx, -dy) * 180 / Math.PI;
      ang = Math.max(-90, Math.min(90, ang));
      onChange?.(fromDesign(ang));
    };
    const up = () => setDragging(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    };
  }, [dragging, onChange]);

  const designVal = toDesign(value);
  const designTarget = target != null ? toDesign(target) : null;

  /* ── Star dot positions (guessing phase) ───── */
  const dots = [
    [-68, 265], [-46, 226], [-22, 205], [6, 198], [32, 212],
    [58, 248], [76, 285], [-78, 282], [-55, 316], [50, 312], [0, 328],
  ];
  const sparkles = [[-60, 244, 10], [48, 222, 8], [-18, 286, 9], [70, 274, 7], [-82, 256, 6]];

  /* ── Zone entrance animation ───── */
  const animStyle = showReveal ? {
    transformOrigin: `${CX}px ${CY}px`,
    animation: 'zonesIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both',
  } : {};

  /* ── Confetti trigger when revealed and 4 pts ───── */
  const showConfetti = showReveal && (
    target != null && Math.abs(toDesign(value) - designTarget) <= 22
  );

  return (
    <>
      <svg ref={svgRef} viewBox="0 0 800 442" width="100%" height="auto"
        style={{
          display: 'block',
          cursor: disabled ? 'default' : 'grab',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          touchAction: 'none',
          filter: 'drop-shadow(0 10px 32px rgba(0,0,0,0.45))',
          maxWidth: 700,
          margin: '0 auto',
        }}
        onMouseDown={(e) => {
          if (disabled) return;
          setDragging(true);
          const svg = svgRef.current;
          if (!svg) return;
          const rect = svg.getBoundingClientRect();
          const dx = (e.clientX - rect.left) * (800 / rect.width) - CX;
          const dy = (e.clientY - rect.top) * (442 / rect.height) - CY;
          let ang = Math.atan2(dx, -dy) * 180 / Math.PI;
          ang = Math.max(-90, Math.min(90, ang));
          onChange?.(fromDesign(ang));
          e.preventDefault();
        }}
        onTouchStart={(e) => {
          if (disabled) return;
          setDragging(true);
          const svg = svgRef.current;
          if (!svg) return;
          const rect = svg.getBoundingClientRect();
          const t = e.touches[0];
          const dx = (t.clientX - rect.left) * (800 / rect.width) - CX;
          const dy = (t.clientY - rect.top) * (442 / rect.height) - CY;
          let ang = Math.atan2(dx, -dy) * 180 / Math.PI;
          ang = Math.max(-90, Math.min(90, ang));
          onChange?.(fromDesign(ang));
          e.preventDefault();
        }}
      >
        <defs>
          <clipPath id="zc">
            <path d={`M${f(spt(-90, R_ZON).x)},${f(spt(-90, R_ZON).y)} A${R_ZON},${R_ZON} 0 0 0 ${f(spt(90, R_ZON).x)},${f(spt(90, R_ZON).y)} L${CX},${CY}Z`} />
          </clipPath>
          <radialGradient id="creamGrad" cx="50%" cy="100%" r="90%">
            <stop offset="0%" stopColor="#FAF5EA" />
            <stop offset="100%" stopColor="#EDE4D3" />
          </radialGradient>
          <radialGradient id="navyGrad" cx="50%" cy="100%" r="80%">
            <stop offset="0%" stopColor="#213568" />
            <stop offset="100%" stopColor="#12204A" />
          </radialGradient>
        </defs>

        {/* ── Cream face ── */}
        <path d={`M${f(spt(-90, R_ZON + 2).x)},${f(spt(-90, R_ZON + 2).y)} A${R_ZON + 2},${R_ZON + 2} 0 0 0 ${f(spt(90, R_ZON + 2).x)},${f(spt(90, R_ZON + 2).y)} L${CX},${CY}Z`}
          fill="url(#creamGrad)" />

        {/* ── Guessing: stars, sparkles, ? ── */}
        {!showReveal && (
          <>
            {dots.map(([a, r], i) => {
              const p = spt(a, r);
              return <circle key={`dot-${i}`} cx={f(p.x)} cy={f(p.y)} r="4.5" fill="#BDB0A0" opacity="0.48" />;
            })}
            {sparkles.map(([a, r, s], i) => {
              const p = spt(a, r);
              const rot = a * 0.4;
              return (
                <g key={`sp-${i}`} transform={`translate(${f(p.x)},${f(p.y)}) rotate(${rot})`}>
                  <line x1={0} y1={-s} x2={0} y2={s} stroke="#BDB0A0" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
                  <line x1={-s} y1={0} x2={s} y2={0} stroke="#BDB0A0" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
                  <line x1={-s * 0.65} y1={-s * 0.65} x2={s * 0.65} y2={s * 0.65} stroke="#BDB0A0" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
                  <line x1={s * 0.65} y1={-s * 0.65} x2={-s * 0.65} y2={s * 0.65} stroke="#BDB0A0" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
                </g>
              );
            })}
            <text x={CX} y={CY - 155} textAnchor="middle"
              fontFamily="'Fredoka One',cursive" fontSize="76" fill="#BDB0A0" opacity="0.28">
              ?
            </text>
          </>
        )}

        {/* ── Revealed: scoring zones ── */}
        {showReveal && designTarget != null && (
          <g style={animStyle} clipPath="url(#zc)">
            {ZONES.map((z, i) => (
              <path key={`z-${i}`}
                d={wedge(R_HUB, R_ZON, designTarget + z.from, designTarget + z.to)}
                fill={z.fill} stroke={z.dark} strokeWidth="2.5" />
            ))}
            {/* divider lines */}
            {[-80, -62, -42, -22, 22, 42, 62, 80].map(dlt => {
              const a = designTarget + dlt;
              const p1 = spt(a, R_HUB + 6), p2 = spt(a, R_ZON - 6);
              return (
                <line key={`div-${dlt}`} x1={f(p1.x)} y1={f(p1.y)} x2={f(p2.x)} y2={f(p2.y)}
                  stroke="#160840" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
              );
            })}
            {/* score labels */}
            {ZONES.filter(z => z.pts > 0).map((z, i) => {
              const midA = designTarget + (z.from + z.to) / 2;
              const lp = spt(midA, (R_HUB + R_ZON) / 2);
              return (
                <text key={`lbl-${i}`} x={f(lp.x)} y={f(lp.y)}
                  textAnchor="middle" dominantBaseline="middle"
                  fontFamily="'Fredoka One',cursive" fontSize="26"
                  fill="white" stroke="#00000088" strokeWidth="5" paintOrder="stroke">
                  {z.pts}
                </text>
              );
            })}
          </g>
        )}

        {/* ── Navy outer rim ── */}
        <path d={wedge(R_RIM_I, R_RIM_O, -90, 90)}
          fill="url(#navyGrad)" stroke="#0D1A3A" strokeWidth="2.5" />

        {/* scalloped teeth */}
        {Array.from({ length: 32 }, (_, i) => {
          const tStep = 180 / 32;
          const aL = -90 + i * tStep;
          const aM = aL + tStep / 2;
          const aR = aL + tStep;
          const bL = spt(aL, R_RIM_O);
          const tip = spt(aM, R_OUTER);
          const bR = spt(aR, R_RIM_O);
          return (
            <polygon key={`tooth-${i}`}
              points={`${f(bL.x)},${f(bL.y)} ${f(tip.x)},${f(tip.y)} ${f(bR.x)},${f(bR.y)}`}
              fill="url(#navyGrad)" stroke="#0D1A3A" strokeWidth="2" strokeLinejoin="round" />
          );
        })}

        {/* white tick marks at every 10° */}
        {Array.from({ length: 19 }, (_, i) => {
          const a = -90 + i * 10;
          const major = i % 3 === 0;
          const p1 = spt(a, R_RIM_I + 6), p2 = spt(a, R_RIM_O - 6);
          return (
            <line key={`tick-${i}`} x1={f(p1.x)} y1={f(p1.y)} x2={f(p2.x)} y2={f(p2.y)}
              stroke="white" strokeWidth={major ? 2.5 : 1.5} strokeLinecap="round"
              opacity={major ? 0.45 : 0.22} />
          );
        })}

        {/* white dots at major ticks (30° intervals) */}
        {Array.from({ length: 7 }, (_, i) => {
          const a = -90 + i * 30;
          const p = spt(a, (R_RIM_I + R_RIM_O) / 2);
          return (
            <circle key={`dot-${i}`} cx={f(p.x)} cy={f(p.y)} r="4" fill="white" opacity="0.28" />
          );
        })}

        {/* ── Pole labels ── */}
        {poleL && (
          <text x={f(spt(-90, R_RIM_I - 14).x + 22)} y={f(spt(-90, R_RIM_I - 14).y + 4)}
            textAnchor="start" fontFamily="'Fredoka One',cursive" fontSize="18"
            fill="#FAF5EA" opacity="0.80">
            {poleL}
          </text>
        )}
        {poleR && (
          <text x={f(spt(90, R_RIM_I - 14).x - 22)} y={f(spt(90, R_RIM_I - 14).y + 4)}
            textAnchor="end" fontFamily="'Fredoka One',cursive" fontSize="18"
            fill="#FAF5EA" opacity="0.80">
            {poleR}
          </text>
        )}

        {/* ── Outer rim glow ring ── */}
        <path d={wedge(R_RIM_O - 2, R_RIM_O, -90, 90)}
          fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />

        {/* ── Inner hub ── */}
        <circle cx={CX} cy={CY} r={R_HUB + 4} fill="#EDE4D3" stroke="#160840" strokeWidth="3" />
        <circle cx={CX} cy={CY} r={R_HUB - 5} fill="url(#navyGrad)" stroke="#0D1A3A" strokeWidth="2" />
        <circle cx={CX} cy={CY} r={R_HUB - 20} fill="#FAF5EA" opacity="0.18" />

        {/* ── Target indicator (revealed) ── */}
        {showReveal && designTarget != null && (
          <>
            <line x1={CX} y1={CY} x2={f(spt(designTarget, R_NDL - 14).x)} y2={f(spt(designTarget, R_NDL - 14).y)}
              stroke="#00E8A5" strokeWidth="7" strokeLinecap="round" />
            <circle cx={f(spt(designTarget, R_NDL - 14).x)} cy={f(spt(designTarget, R_NDL - 14).y)}
              r="14" fill="#00E8A5" stroke="#160840" strokeWidth="3" />
            <circle cx={f(spt(designTarget, R_NDL - 14).x)} cy={f(spt(designTarget, R_NDL - 14).y)}
              r="5.5" fill="#160840" />
          </>
        )}

        {/* ── Player needle ── */}
        <line x1={CX} y1={CY} x2={f(spt(designVal, R_NDL).x)} y2={f(spt(designVal, R_NDL).y)}
          stroke={disabled ? '#888' : '#E63440'} strokeWidth="9" strokeLinecap="round" />
        {/* highlight */}
        <line x1={CX} y1={CY} x2={f(spt(designVal, R_NDL).x)} y2={f(spt(designVal, R_NDL).y)}
          stroke="rgba(255,255,255,0.22)" strokeWidth="3" strokeLinecap="round" />
        {/* pivot */}
        <circle cx={CX} cy={CY} r="27" fill="#E63440" stroke="#160840" strokeWidth="4" />
        <circle cx={CX} cy={CY} r="10" fill="#fff" />
        <circle cx={CX} cy={CY} r="4" fill="#E63440" />
      </svg>

      <style>{`
        @keyframes zonesIn {
          from { transform: scale(0.1); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
      `}</style>
    </>
  );
}
