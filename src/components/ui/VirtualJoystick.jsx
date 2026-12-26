import React, { useRef, useState } from 'react';

export default function VirtualJoystick({ onChange, onVertical, onBoost }) {
  const baseRef = useRef();
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);

  const maxRadius = 34;

  const updateFromPointer = (clientX, clientY) => {
    if (!baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onChange({ x: dx / maxRadius, y: dy / maxRadius });
  };

  const reset = () => {
    dragging.current = false;
    setKnob({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  };

  return (
    <div className="controls-overlay">
      {/* Left: Virtual Joystick */}
      <div
        ref={baseRef}
        className="joystick-base"
        aria-label="Swim joystick"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragging.current) updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={reset}
        onPointerCancel={reset}
      >
        <div
          className="joystick-knob"
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
        />
      </div>

      {/* Right: Swim Up / Down & Boost */}
      <div className="action-pad">
        <button
          type="button"
          className="action-circle-btn boost-btn"
          onClick={onBoost}
          aria-label="Boost forward"
        >
          ⚡
        </button>
        <div className="vertical-pad">
          <button
            type="button"
            className="action-circle-btn"
            onPointerDown={() => onVertical(1)}
            onPointerUp={() => onVertical(0)}
            onPointerLeave={() => onVertical(0)}
            aria-label="Swim up"
          >
            ▲
          </button>
          <button
            type="button"
            className="action-circle-btn"
            onPointerDown={() => onVertical(-1)}
            onPointerUp={() => onVertical(0)}
            onPointerLeave={() => onVertical(0)}
            aria-label="Swim down"
          >
            ▼
          </button>
        </div>
      </div>
    </div>
  );
}
