import { useState, useEffect, useRef } from 'react';

/**
 * FadeContent - Free React Bits component
 * Soft fade-in container with optional subtle blur and direction translation.
 */
export default function FadeContent({
  children,
  blur = true,
  duration = 0.6,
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
    }, 500);

    return () => {
      clearTimeout(fallbackTimer);
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [inView]);

  return (
    <div
      ref={ref}
      className={`reactbits-fade-content ${className}`}
      style={{
        ...style,
        opacity: inView ? 1 : 0,
        filter: blur ? (inView ? 'blur(0px)' : 'blur(6px)') : 'none',
        transition: `opacity ${duration}s cubic-bezier(0.2, 0.9, 0.3, 1), filter ${duration}s cubic-bezier(0.2, 0.9, 0.3, 1)`,
        transitionDelay: `${delay}ms`,
        willChange: 'opacity, filter'
      }}
    >
      {children}
    </div>
  );
}
