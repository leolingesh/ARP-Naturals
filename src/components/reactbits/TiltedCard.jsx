import { useState, useRef } from 'react';

/**
 * TiltedCard - Free React Bits component
 * Smooth 3D tilt interaction with glare reflection.
 * Clamped to subtle botanical tilt (max 5-8 degrees) to maintain luxury elegance.
 * Auto-disables on touch screens and prefers-reduced-motion.
 */
export default function TiltedCard({
  children,
  maxTilt = 6,
  scale = 1.015,
  perspective = 800,
  showGlare = true,
  className = '',
  style = {}
}) {
  const [transform, setTransform] = useState('');
  const [glarePosition, setGlarePosition] = useState({ x: 50, y: 50, opacity: 0 });
  const [isTouchDevice] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  });
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (isTouchDevice || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateX = ((y / rect.height) - 0.5) * -maxTilt;
    const rotateY = ((x / rect.width) - 0.5) * maxTilt;

    setTransform(`perspective(${perspective}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`);

    if (showGlare) {
      setGlarePosition({
        x: (x / rect.width) * 100,
        y: (y / rect.height) * 100,
        opacity: 0.12
      });
    }
  };

  const handleMouseLeave = () => {
    if (isTouchDevice) return;
    setTransform(`perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`);
    setGlarePosition((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`reactbits-tilted-card ${className}`}
      style={{
        position: 'relative',
        transform: isTouchDevice ? 'none' : transform,
        transition: 'transform 0.25s cubic-bezier(0.2, 0.9, 0.3, 1)',
        transformStyle: 'preserve-3d',
        willChange: isTouchDevice ? 'auto' : 'transform',
        ...style
      }}
    >
      {children}

      {showGlare && !isTouchDevice && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            borderRadius: 'inherit',
            background: `radial-gradient(circle at ${glarePosition.x}% ${glarePosition.y}%, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 65%)`,
            opacity: glarePosition.opacity,
            transition: 'opacity 0.3s ease',
            mixBlendMode: 'overlay',
            zIndex: 3
          }}
        />
      )}
    </div>
  );
}
