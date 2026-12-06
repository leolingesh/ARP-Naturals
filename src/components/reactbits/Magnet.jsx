import { useState, useRef } from 'react';

/**
 * Magnet - Free React Bits component
 * Attracts interactive elements gently towards the cursor on hover.
 * Auto-disables on touch screens and prefers-reduced-motion.
 */
export default function Magnet({
  children,
  strength = 15,
  range = 80,
  className = '',
  style = {}
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDisabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return Boolean(isTouch || prefersReducedMotion);
  });
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (isDisabled || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distX = e.clientX - centerX;
    const distY = e.clientY - centerY;
    const distance = Math.sqrt(distX * distX + distY * distY);

    if (distance < range) {
      const pull = 1 - distance / range;
      setPosition({
        x: (distX / (rect.width / 2)) * strength * pull,
        y: (distY / (rect.height / 2)) * strength * pull
      });
    } else {
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`reactbits-magnet ${className}`}
      style={{
        display: 'inline-block',
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        transition: position.x === 0 && position.y === 0
          ? 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
          : 'transform 0.1s ease-out',
        willChange: 'transform',
        ...style
      }}
    >
      {children}
    </div>
  );
}
