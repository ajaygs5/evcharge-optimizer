import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

/**
 * Smoothly animates numeric transitions for KPI statistics while preserving
 * exact Indian Rupee (₹), integer, or decimal formatting.
 */
export default function AnimatedNumber({ value, formatter, duration = 0.55 }) {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value ?? 0);
  const previousRef = useRef(value ?? 0);

  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      previousRef.current = 0;
      setDisplayValue(null);
      return;
    }

    if (shouldReduceMotion) {
      previousRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = Number.isFinite(previousRef.current) ? previousRef.current : 0;
    const controls = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest),
      onComplete: () => {
        previousRef.current = value;
        setDisplayValue(value);
      },
    });

    previousRef.current = value;
    return () => controls.stop();
  }, [value, duration, shouldReduceMotion]);

  if (displayValue === null || displayValue === undefined) {
    return <span>—</span>;
  }

  return <span>{formatter ? formatter(displayValue) : displayValue}</span>;
}
