import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { ReactNode } from 'react';
import { useRef } from 'react';

interface InteractiveTiltProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  shiftRange?: number;
  scaleOnHover?: number;
  glare?: boolean;
}

export function InteractiveTilt({
  children,
  className = '',
  maxTilt = 14,
  shiftRange = 14,
  scaleOnHover = 1.04,
  glare = true,
}: InteractiveTiltProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawHover = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 16, mass: 0.5 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);
  const smoothHover = useSpring(rawHover, { stiffness: 220, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const translateX = useTransform(smoothX, [-0.5, 0.5], [-shiftRange, shiftRange]);
  const translateY = useTransform(smoothY, [-0.5, 0.5], [-shiftRange, shiftRange]);
  const scale = useTransform(smoothHover, [0, 1], [1, scaleOnHover]);

  const glareBackground = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) => {
      const px = ((x + 0.5) * 100).toFixed(1);
      const py = ((y + 0.5) * 100).toFixed(1);
      return `radial-gradient(circle at ${px}% ${py}%, rgba(223, 183, 117, 0.24), transparent 60%)`;
    }
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
    rawHover.set(1);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    rawHover.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 900 }}
      className={className}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          x: translateX,
          y: translateY,
          scale,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBackground,
              opacity: smoothHover,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}
