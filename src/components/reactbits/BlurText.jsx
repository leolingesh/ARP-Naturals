import { useState, useEffect, useRef } from 'react';

/**
 * BlurText - Free React Bits component
 * Progressively reveals words or letters with a soft blur filter and translation.
 * Fully compatible with React 19 and respects prefers-reduced-motion.
 */
export default function BlurText({
  text = '',
  delay = 50,
  className = '',
  animateBy = 'words', // 'words' | 'letters'
  direction = 'top', // 'top' | 'bottom'
  onAnimationComplete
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
    }, 450);

    return () => {
      clearTimeout(fallbackTimer);
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [inView]);

  const elements = animateBy === 'words' ? text.split(' ') : text.split('');

  const translateY = direction === 'top' ? '-8px' : '8px';

  return (
    <span
      ref={ref}
      className={`reactbits-blur-text ${className}`}
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        gap: animateBy === 'words' ? '0.28em' : '0'
      }}
    >
      {elements.map((segment, index) => (
        <span
          key={index}
          style={{
            display: 'inline-block',
            filter: inView ? 'blur(0px)' : 'blur(8px)',
            opacity: inView ? 1 : 0,
            transform: inView ? 'translate3d(0,0,0)' : `translate3d(0, ${translateY}, 0)`,
            transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), filter 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)`,
            transitionDelay: inView ? `${index * delay}ms` : '0ms',
            willChange: 'filter, opacity, transform'
          }}
          onTransitionEnd={
            index === elements.length - 1 && onAnimationComplete
              ? onAnimationComplete
              : undefined
          }
        >
          {segment}
        </span>
      ))}
    </span>
  );
}
