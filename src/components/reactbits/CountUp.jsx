import { useState, useEffect, useRef } from 'react';

/**
 * CountUp - Official React Bits Free Component (Vanilla React + CSS)
 * Smoothly animates numbers from start to target value using easeOut timing when scrolled into view.
 */
export default function CountUp({
  from = 0,
  to = 100,
  duration = 1.8, // seconds
  prefix = '',
  suffix = '',
  className = '',
  decimals = 0,
  threshold = 0.2
}) {
  const [value, setValue] = useState(() => {
    if (typeof window === 'undefined') return to;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return to;
    }
    return from;
  });
  const ref = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          observer.unobserve(entry.target);

          const startTime = performance.now();
          const step = (currentTime) => {
            const elapsed = (currentTime - startTime) / 1000;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic: 1 - pow(1 - progress, 3)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentVal = from + (to - from) * easeOut;

            setValue(currentVal);

            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setValue(to);
            }
          };

          requestAnimationFrame(step);
        }
      },
      { threshold }
    );

    const current = ref.current;
    if (current) {
      observer.observe(current);
    }

    return () => {
      if (current) {
        observer.unobserve(current);
      }
    };
  }, [from, to, duration, threshold]);

  return (
    <span ref={ref} className={`reactbits-countup ${className}`}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
