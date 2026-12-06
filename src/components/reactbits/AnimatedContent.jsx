import { useState, useEffect, useRef } from 'react';

/**
 * AnimatedContent - Free React Bits component
 * Smooth scroll-triggered container animation with direction, distance, and duration options.
 */
export default function AnimatedContent({
  children,
  distance = 30,
  direction = 'vertical', // 'vertical' | 'horizontal'
  reverse = false,
  duration = 0.65,
  delay = 0,
  className = '',
  style = {}
}) {
  const [inView, setInView] = useState(() => {
    if (typeof IntersectionObserver === 'undefined') return true;
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });
  const ref = useRef(null);

  useEffect(() => {
    if (inView) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (ref.current) {
            observer.unobserve(ref.current);
          }
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px' }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    const fallbackTimer = setTimeout(() => {
      setInView(true);
    }, 600);

    return () => {
      clearTimeout(fallbackTimer);
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [inView]);

  const offset = reverse ? -distance : distance;
  const transform = inView
    ? 'translate3d(0, 0, 0)'
    : direction === 'vertical'
    ? `translate3d(0, ${offset}px, 0)`
    : `translate3d(${offset}px, 0, 0)`;

  return (
    <div
      ref={ref}
      className={`reactbits-animated-content ${className}`}
      style={{
        ...style,
        opacity: inView ? 1 : 0,
        transform,
        transition: `opacity ${duration}s cubic-bezier(0.2, 0.9, 0.3, 1), transform ${duration}s cubic-bezier(0.2, 0.9, 0.3, 1)`,
        transitionDelay: `${delay}ms`,
        willChange: 'opacity, transform'
      }}
    >
      {children}
    </div>
  );
}
