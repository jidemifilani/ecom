'use client';

import { motion, useReducedMotion } from 'motion/react';

/** Fade-and-rise in when the element enters the viewport. */
export const FadeIn = ({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) => {
  const shouldReduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={shouldReduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={
        shouldReduce
          ? { duration: 0.01 }
          : { type: 'spring', stiffness: 240, damping: 24, delay }
      }
    >
      {children}
    </motion.div>
  );
};

/** Stagger-reveal a list. Each direct child fades in sequentially. */
export const StaggerList = ({
  children,
  className,
  as: Tag = 'ul',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'ul' | 'ol' | 'div';
}) => {
  const shouldReduce = useReducedMotion();
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: shouldReduce ? 0 : 0.1, delayChildren: 0.05 },
        },
      }}
    >
      {children}
    </MotionTag>
  );
};

/** Individual item inside a StaggerList. */
export const StaggerItem = ({
  children,
  className,
  as: Tag = 'li',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'li' | 'div';
}) => {
  const shouldReduce = useReducedMotion();
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      className={className}
      variants={{
        hidden: { opacity: 0, y: shouldReduce ? 0 : 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { type: 'spring', stiffness: 260, damping: 22 },
        },
      }}
    >
      {children}
    </MotionTag>
  );
};
