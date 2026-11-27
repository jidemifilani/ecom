'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ImageOff } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/money';
import type { ProductCardItem } from '@/components/shop/product-card';

type HeroSliderProps = {
  products: readonly ProductCardItem[];
  locale: string;
  storeName?: string;
};

const TRANSITION = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 28,
  mass: 0.9,
};

const textVariants = {
  enter: (dir: number) => ({ x: dir >= 0 ? 48 : -48, opacity: 0, filter: 'blur(4px)' }),
  center: { x: 0, opacity: 1, filter: 'blur(0px)' },
  exit: (dir: number) => ({ x: dir >= 0 ? -32 : 32, opacity: 0, filter: 'blur(4px)' }),
};

const imageVariants = {
  enter: (dir: number) => ({ x: dir >= 0 ? 80 : -80, opacity: 0, scale: 0.93 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir: number) => ({ x: dir >= 0 ? -48 : 48, opacity: 0, scale: 0.95 }),
};

export const HeroSlider = ({ products, locale, storeName }: HeroSliderProps) => {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const shouldReduce = useReducedMotion();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const count = products.length;

  const goTo = useCallback(
    (idx: number, dir: number) => {
      setDirection(dir);
      setCurrent(idx);
    },
    [],
  );

  const next = useCallback(() => goTo((current + 1) % count, 1), [current, count, goTo]);
  const prev = useCallback(
    () => goTo((current - 1 + count) % count, -1),
    [current, count, goTo],
  );

  useEffect(() => {
    if (paused || shouldReduce || count <= 1) return;
    intervalRef.current = setInterval(next, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [paused, shouldReduce, next, count]);

  if (count === 0) return null;

  const product = products[current]!;
  const onSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.basePrice;
  const discountPercent = onSale
    ? Math.round(
        ((product.compareAtPrice! - product.basePrice) / product.compareAtPrice!) * 100,
      )
    : 0;

  const transition = shouldReduce
    ? { duration: 0.01 }
    : TRANSITION;

  return (
    <section
      aria-label="Featured products"
      aria-roledescription="carousel"
      className="relative overflow-hidden border-b"
      style={{ borderColor: 'var(--color-border, oklch(0.3 0.02 260))' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Holographic background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 70% 50%, oklch(0.25 0.06 var(--accent-h, 240) / 0.35) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(135deg, oklch(0.9 0.08 var(--accent-h, 240) / 0.04) 0%, transparent 50%, oklch(0.75 0.14 var(--accent-h, 240) / 0.06) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[90rem] px-4 py-10 sm:px-6 sm:py-14 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">

          {/* Text pane */}
          <div className="relative min-h-[280px] overflow-hidden lg:min-h-[320px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={product.id}
                custom={direction}
                variants={textVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={transition}
              >
                {storeName ? (
                  <p
                    className="text-sm font-semibold tracking-widest uppercase"
                    style={{ color: 'var(--color-accent, oklch(0.72 0.17 240))' }}
                  >
                    {storeName}
                  </p>
                ) : null}

                {onSale ? (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.15, type: 'spring', stiffness: 400, damping: 20 }}
                    className="mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-semibold"
                    style={{
                      background: 'oklch(0.65 0.21 25 / 0.15)',
                      color: 'oklch(0.78 0.18 25)',
                      border: '1px solid oklch(0.65 0.21 25 / 0.25)',
                    }}
                  >
                    {discountPercent}% off
                  </motion.span>
                ) : null}

                <h1
                  className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl"
                  style={{ color: 'var(--color-fg, oklch(0.97 0.01 260))' }}
                >
                  {product.name}
                </h1>

                {product.shortDescription ? (
                  <p
                    className="mt-4 max-w-md text-base leading-relaxed"
                    style={{ color: 'var(--color-muted, oklch(0.72 0.02 260))' }}
                  >
                    {product.shortDescription}
                  </p>
                ) : null}

                <div className="mt-3 flex items-baseline gap-3">
                  <span
                    className="text-2xl font-semibold"
                    style={{ color: 'var(--color-fg, oklch(0.97 0.01 260))' }}
                  >
                    {formatMoney(product.basePrice, product.currency, locale)}
                  </span>
                  {onSale ? (
                    <span
                      className="text-base line-through"
                      style={{ color: 'var(--color-muted, oklch(0.72 0.02 260))' }}
                    >
                      <span className="sr-only">was </span>
                      {formatMoney(product.compareAtPrice!, product.currency, locale)}
                    </span>
                  ) : null}
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Button size="lg" asChild>
                    <Link href={`/p/${product.slug}`}>Shop now</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/search">Browse all</Link>
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Image pane */}
          <div className="relative min-h-[300px] overflow-hidden" aria-hidden="true">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`img-${product.id}`}
                custom={direction}
                variants={imageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={transition}
                className="relative aspect-square w-full"
              >
                <motion.div
                  className="relative h-full w-full overflow-hidden"
                  whileHover={shouldReduce ? undefined : { scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  style={{
                    borderRadius: '1.25rem',
                    background: 'oklch(0.18 0.02 260 / 0.6)',
                    backdropFilter: 'blur(24px)',
                    border: '1px solid oklch(1 0 0 / 0.08)',
                    boxShadow:
                      '0 32px 64px oklch(0 0 0 / 0.4), inset 0 1px 0 oklch(1 0 0 / 0.1)',
                  }}
                >
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 90vw, 45vw"
                      className="object-cover"
                      style={{ borderRadius: '1.25rem' }}
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center">
                      <ImageOff
                        className="size-12"
                        style={{ color: 'var(--color-muted, oklch(0.72 0.02 260))' }}
                      />
                    </div>
                  )}
                  <div
                    className="pointer-events-none absolute right-0 bottom-0 left-0 h-1/3"
                    style={{
                      background:
                        'linear-gradient(to top, oklch(0.12 0.02 260 / 0.6), transparent)',
                      borderRadius: '0 0 1.25rem 1.25rem',
                    }}
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Controls */}
        {count > 1 ? (
          <div className="mt-8 flex items-center justify-between">
            {/* Dot indicators */}
            <div role="tablist" aria-label="Slide indicators" className="flex items-center gap-2">
              {products.map((p, i) => (
                <motion.button
                  key={p.id}
                  role="tab"
                  aria-selected={i === current}
                  aria-label={`Slide ${i + 1}: ${p.name}`}
                  onClick={() => goTo(i, i > current ? 1 : -1)}
                  animate={{
                    width: i === current ? '2rem' : '0.5rem',
                    background:
                      i === current
                        ? 'var(--color-accent, oklch(0.72 0.17 240))'
                        : 'oklch(0.72 0.02 260 / 0.4)',
                  }}
                  transition={shouldReduce ? { duration: 0.01 } : { type: 'spring', stiffness: 400, damping: 28 }}
                  className="h-2 rounded-full"
                  style={{ minWidth: '0.5rem' }}
                  whileHover={shouldReduce ? undefined : { scale: 1.3 }}
                  whileTap={shouldReduce ? undefined : { scale: 0.9 }}
                />
              ))}
            </div>

            {/* Arrow controls */}
            <div className="flex gap-2">
              {([
                { label: 'Previous product', action: prev, Icon: ArrowLeft },
                { label: 'Next product', action: next, Icon: ArrowRight },
              ] as const).map(({ label, action, Icon }) => (
                <motion.button
                  key={label}
                  aria-label={label}
                  onClick={action}
                  whileHover={shouldReduce ? undefined : { scale: 1.1, backgroundColor: 'oklch(0.25 0.04 260 / 0.8)' }}
                  whileTap={shouldReduce ? undefined : { scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className="grid size-10 place-items-center rounded-full"
                  style={{
                    background: 'oklch(0.18 0.02 260 / 0.6)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid oklch(1 0 0 / 0.1)',
                    color: 'var(--color-fg, oklch(0.97 0.01 260))',
                  }}
                >
                  <Icon className="size-4" strokeWidth={1.75} />
                </motion.button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
};
