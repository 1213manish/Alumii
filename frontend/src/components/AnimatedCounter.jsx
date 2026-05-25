import { useEffect, useRef, useState } from 'react';

function formatValue(value, locale, decimals) {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export default function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  duration = 1200,
  locale = 'en-IN',
  decimals = 0,
  fallback = '—',
  className = '',
}) {
  const [displayValue, setDisplayValue] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || hasStarted || !Number.isFinite(Number(value))) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, hasStarted]);

  useEffect(() => {
    const target = Number(value);
    if (!hasStarted || !Number.isFinite(target)) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReducedMotion) {
      setDisplayValue(target);
      return;
    }

    let frameId;
    let startTime;

    const tick = (time) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - (1 - progress) * (1 - progress);
      setDisplayValue(target * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [duration, hasStarted, value]);

  if (!Number.isFinite(Number(value))) {
    return <span className={className}>{fallback}</span>;
  }

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatValue(displayValue, locale, decimals)}
      {suffix}
    </span>
  );
}
