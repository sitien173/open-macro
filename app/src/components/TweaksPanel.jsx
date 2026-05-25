import React, { useState, useEffect, useRef } from 'react';

export function TweakSection({ label }) {
  return <div className="twk-sect">{label}</div>;
}

export function TweakRadio({ label, value, onChange, options = [] }) {
  return (
    <div className="twk-row">
      <div className="twk-lbl">
        <span>{label}</span>
      </div>
      <div className="twk-seg">
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          const active = value === val;
          return (
            <button
              key={val}
              className={active ? "active" : ""}
              onClick={() => onChange(val)}
              type="button"
            >
              {lbl}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TweakSelect({ label, value, onChange, options = [] }) {
  return (
    <div className="twk-row">
      <div className="twk-lbl">
        <span>{label}</span>
      </div>
      <select 
        className="twk-field" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return <option key={val} value={val}>{lbl}</option>;
        })}
      </select>
    </div>
  );
}

export function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl">
        <span>{label}</span>
      </div>
      <button 
        className={"twk-toggle" + (value ? " on" : "")} 
        onClick={() => onChange(!value)}
        type="button"
      >
        <i />
      </button>
    </div>
  );
}

export function TweakButton({ label, onClick }) {
  return (
    <button 
      className="twk-btn" 
      onClick={onClick}
      type="button"
      style={{ marginTop: 6 }}
    >
      {label}
    </button>
  );
}

export function TweaksPanel({ title = 'Tweaks', children, open, setOpen }) {
  const panelRef = useRef(null);
  const [position, setPosition] = useState({ right: 16, bottom: 16 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, r: 16, b: 16 });

  const handleMouseDown = (e) => {
    // Only drag from the header
    if (e.target.closest('.twk-hd')) {
      setIsDragging(true);
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        r: position.right,
        b: position.bottom
      };
      e.preventDefault();
    }
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      
      const newRight = Math.max(16, Math.min(window.innerWidth - 300, dragStart.current.r - dx));
      const newBottom = Math.max(16, Math.min(window.innerHeight - 100, dragStart.current.b - dy));
      
      setPosition({
        right: newRight,
        bottom: newBottom
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  if (!open) return null;

  return (
    <div 
      className="twk-panel" 
      ref={panelRef}
      style={{ 
        right: position.right, 
        bottom: position.bottom,
        cursor: "default"
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="twk-hd">
        <b>{title}</b>
        <button className="twk-x" onClick={() => setOpen(false)} type="button">×</button>
      </div>
      <div className="twk-body">
        {children}
      </div>
    </div>
  );
}

export default TweaksPanel;
