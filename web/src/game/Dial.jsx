import { useEffect, useRef, useState } from 'react';

const CX = 150, CY = 150, R = 120, STROKE = 18;

function angleFromEvent(svg, evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX; pt.y = evt.clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return 0;
  const inv = ctm.inverse();
  const local = pt.matrixTransform(inv);
  const dx = local.x - CX, dy = CY - local.y; // y flipped (SVG y grows down)
  let deg = Math.atan2(dy, dx) * 180 / Math.PI; // -180..180
  if (deg < 0) deg = 0;
  if (deg > 180) deg = 180;
  return deg;
}

export function Dial({ value, onChange, disabled, revealTarget = null }) {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const a = angleFromEvent(svgRef.current, e.touches?.[0] || e);
      onChange?.(a);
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

  const rad = (value * Math.PI) / 180;
  const nx = CX + R * Math.cos(rad);
  const ny = CY - R * Math.sin(rad);

  const path = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;

  return (
    <svg ref={svgRef} viewBox="0 0 300 180" width="100%" style={{ maxWidth: 480, touchAction: 'none' }}>
      <path d={path} stroke="#222b3a" strokeWidth={STROKE} fill="none" strokeLinecap="round" />
      {[0, 45, 90, 135, 180].map((d) => {
        const r = (d * Math.PI) / 180;
        const x1 = CX + (R - STROKE) * Math.cos(r);
        const y1 = CY - (R - STROKE) * Math.sin(r);
        const x2 = CX + (R + STROKE) * Math.cos(r);
        const y2 = CY - (R + STROKE) * Math.sin(r);
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a4458" strokeWidth={1} />;
      })}
      {revealTarget != null && (
        <line
          x1={CX + (R - STROKE) * Math.cos((revealTarget * Math.PI) / 180)}
          y1={CY - (R - STROKE) * Math.sin((revealTarget * Math.PI) / 180)}
          x2={CX + (R + STROKE) * Math.cos((revealTarget * Math.PI) / 180)}
          y2={CY - (R + STROKE) * Math.sin((revealTarget * Math.PI) / 180)}
          stroke="#22c55e" strokeWidth={3}
        />
      )}
      <line
        x1={CX} y1={CY} x2={nx} y2={ny}
        stroke={disabled ? '#64748b' : '#fbbf24'} strokeWidth={4} strokeLinecap="round"
        style={{ cursor: disabled ? 'default' : 'grab' }}
        onMouseDown={() => !disabled && setDragging(true)}
        onTouchStart={() => !disabled && setDragging(true)}
      />
      <circle cx={CX} cy={CY} r={6} fill="#fbbf24" />
    </svg>
  );
}
