# Box For Less – 21st.dev prompts used

Exact copies of the 21st.dev component prompts used to build the Box For Less site, in the order they were used.
The site does not use React, Tailwind or TypeScript, so each component was rebuilt in plain JavaScript and CSS.

| # | Component | Used for | Built as |
| --- | --- | --- | --- |
| 1 | Coverflow carousel (shadcn) | "Explore Our Product Range" on Home and Products | `preview/coverflow.js` + CSS in `preview/content.css` |
| 2 | Rally wordmark footer (21st.dev/@kedhareswer) | Site footer with the "box for less" wordmark game | `preview/rally.js`, `wordmark()` in `art.mjs`, footer in `build.mjs` |
| 3 | Edge Blur Marquee Hero by Cycloto | Home page hero | `preview/marquee.js`, hero in `build.mjs`, photos in `content.json` (`heroRows`) |

## 1. Coverflow carousel

Request: "i want you to add this section … you know the product they do so use the product images and also description please.."

~~~~~text
You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:
```tsx
coverflow-carousel.tsx
"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export interface CoverflowSlide {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  meta?: { label: string; value: string }[];
}

export interface CoverflowCarouselProps {
  slides: CoverflowSlide[];
  /** Degrees the first neighbour tilts. */
  rotate?: number;
  /** How far the first neighbour recedes, as a fraction of card width. */
  depth?: number;
  /** Viewer distance as a multiple of card width — smaller is a wider lens. */
  perspective?: number;
  /** Exponent on distance. Below 1 the rake eases off as cards travel out. */
  falloff?: number;
  /** Opacity lost per step from the centre. */
  fade?: number;
  /** Any CSS length. Everything else is derived from it, so the rake scales. */
  cardWidth?: string;
  /** Space between cards, as a fraction of card width. */
  gap?: number;
  loop?: boolean;
  showCaption?: boolean;
  showPagination?: boolean;
  showNavigation?: boolean;
  /** Names the carousel for assistive tech. */
  label?: string;
  className?: string;
  cardClassName?: string;
}

export function CoverflowCarousel({
  slides,
  rotate = 44,
  depth = 0.6,
  perspective = 3,
  falloff = 0.56,
  fade = 0.1,
  cardWidth = "clamp(148px, 22vw, 260px)",
  gap = 0.05,
  loop = true,
  showCaption = false,
  showPagination = false,
  showNavigation = false,
  label = "Cover carousel",
  className,
  cardClassName,
}: CoverflowCarouselProps) {
  const count = slides.length;

  const frameRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  /** Fractional card index at the centre. The single source of truth. */
  const posRef = React.useRef(0);
  /** Where the current settle is headed. Stepping off `pos` instead would
      swallow a keypress that lands mid-flight, before the round-off moves. */
  const targetRef = React.useRef(0);
  const widthRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const dragRef = React.useRef<{
    id: number;
    x: number;
    pos: number;
    v: number;
    t: number;
  } | null>(null);

  const [selected, setSelected] = React.useState(0);

  /** Nearest whole card, folded back into 0..count-1. */
  const indexAt = React.useCallback(
    (pos: number) => ((Math.round(pos) % count) + count) % count,
    [count],
  );

  // Paint straight to the DOM. Sixty state updates a second would re-render
  // every card for numbers React never needs to see.
  const paint = React.useCallback(() => {
    const width = widthRef.current;
    if (!width) return;
    const pitch = width * (1 + gap);
    const pos = posRef.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      // Fold the distance into the shorter way round the ring. This is the
      // whole looping mechanism — no cloned nodes, no shuffling the DOM.
      let offset = index - pos;
      if (loop) {
        offset = ((offset % count) + count) % count;
        if (offset > count / 2) offset -= count;
      }

      const distance = Math.abs(offset);
      // Both the tilt and the recession ease off as cards travel out —
      // doubling the distance adds only about half again as much of each.
      // A linear ramp folds the second card shut; this keeps it readable.
      const ramp = Math.pow(distance, falloff);
      // Capped short of edge-on so a far card never turns its back.
      const tilt = Math.min(rotate * ramp, 82) * Math.sign(offset);

      card.style.transform =
        `translateX(calc(-50% + ${offset * pitch}px)) ` +
        `translateZ(${-depth * width * ramp}px) rotateY(${-tilt}deg)`;

      // A card is teleported across the ring at exactly half a turn out, so it
      // has to be gone by then or the jump is visible.
      const edge = loop ? Math.min(1, Math.max(0, count / 2 - distance)) : 1;
      card.style.opacity = String(Math.max(0, 1 - fade * distance) * edge);
      card.style.zIndex = String(100 - Math.round(distance));
    });
  }, [count, depth, fade, falloff, gap, loop, rotate]);

  const settle = React.useCallback(
    (target: number) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      targetRef.current = target;
      setSelected(indexAt(target));

      const step = () => {
        const remaining = target - posRef.current;
        if (Math.abs(remaining) < 0.0004) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          return;
        }
        // ponytail: exponential ease-out, not a spring. Swap in a spring only
        // if the settle needs overshoot.
        posRef.current += remaining * 0.16;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [indexAt, paint],
  );

  const clamp = React.useCallback(
    (pos: number) => (loop ? pos : Math.max(0, Math.min(count - 1, pos))),
    [count, loop],
  );

  const goTo = React.useCallback(
    (index: number) => {
      // Take the shorter way round rather than unwinding the whole ring.
      const target = loop
        ? index + Math.round((targetRef.current - index) / count) * count
        : index;
      settle(clamp(target));
    },
    [clamp, count, loop, settle],
  );

  const nudge = React.useCallback(
    (by: number) => settle(clamp(Math.round(targetRef.current) + by)),
    [clamp, settle],
  );

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    targetRef.current = posRef.current;
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      pos: posRef.current,
      v: 0,
      t: performance.now(),
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;

    const pitch = widthRef.current * (1 + gap);
    if (!pitch) return;

    const now = performance.now();
    const previous = posRef.current;
    posRef.current = clamp(drag.pos - (event.clientX - drag.x) / pitch);
    // Cards per second, for the throw.
    drag.v = ((posRef.current - previous) / Math.max(now - drag.t, 1)) * 1000;
    drag.t = now;

    const index = indexAt(posRef.current);
    if (index !== selected) setSelected(index);
    paint();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    // Let a flick carry, but never more than two cards.
    const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
    settle(clamp(Math.round(posRef.current + carried)));
  };

  // Card width drives pitch, depth and perspective, so it is the only thing
  // worth measuring — and only when the box actually changes.
  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const measure = () => {
      const card = cardRefs.current[0];
      if (!card) return;
      widthRef.current = card.offsetWidth;
      paint();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [paint]);

  React.useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const active = slides[selected];

  return (
    <div
      className={cn("w-full", className)}
      style={{ ["--cf-card" as string]: cardWidth }}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="relative">
        <div
          ref={frameRef}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              nudge(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              nudge(1);
            }
          }}
          // Vertical padding keeps the drop shadows clear of the overflow clip.
          className="cursor-grab overflow-hidden py-10 outline-none ring-ring focus-visible:ring-2 active:cursor-grabbing"
          style={{
            perspective: `calc(var(--cf-card) * ${perspective})`,
            // Horizontal drag is ours; the page keeps vertical scrolling.
            touchAction: "pan-y",
          }}
        >
          <div
            className="relative select-none"
            style={{
              height: "var(--cf-card)",
              transformStyle: "preserve-3d",
            }}
          >
            {slides.map((slide, index) => (
              <div
                key={index}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                className={cn(
                  "absolute left-1/2 top-0 aspect-square overflow-hidden rounded-2xl bg-muted shadow-xl will-change-transform",
                  cardClassName,
                )}
                style={{ width: "var(--cf-card)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.src}
                  alt={slide.alt}
                  draggable={false}
                  className="h-full w-full select-none object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {showNavigation && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => nudge(-1)}
              className="absolute left-3 top-1/2 z-[200] -translate-y-1/2 rounded-full bg-background/70 p-2 text-foreground backdrop-blur transition hover:bg-background"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => nudge(1)}
              className="absolute right-3 top-1/2 z-[200] -translate-y-1/2 rounded-full bg-background/70 p-2 text-foreground backdrop-blur transition hover:bg-background"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {showCaption && active?.title && (
        <div
          key={selected}
          className="mt-2 flex flex-col items-center px-6 duration-300 animate-in fade-in"
        >
          <p className="text-[15px] font-semibold tracking-tight text-foreground">
            {active.title}
          </p>
          {active.subtitle && (
            <p className="mt-1 text-[13px] text-muted-foreground">
              {active.subtitle}
            </p>
          )}
          {active.meta && active.meta.length > 0 && (
            <dl className="mt-10 w-full max-w-[230px] text-[12px]">
              {active.meta.map((row) => (
                <div key={row.label} className="flex justify-between py-[5px]">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="font-medium text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {showPagination && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === selected}
              onClick={() => goTo(index)}
              className={cn(
                "size-2 rounded-full bg-foreground transition-opacity",
                index === selected ? "opacity-100" : "opacity-30",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}


demo.tsx
// This is a file with a demo for your component
// That's what users will see in the preview
// Create new files in this directory to add more demos
"use client";

import { CoverflowCarousel } from "@/components/ui/coverflow-carousel";

const R2 = "https://pub-940ccf6255b54fa799a9b01050e6c227.r2.dev/stock-images";
const UNSPLASH = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=640&h=640&fit=crop&q=70&auto=format`;
 
const SLIDES = [
  {
    src: `${R2}/767d99bb371a54d0d36751e8cecae43c.jpg`,
    alt: "Diver silhouetted inside a sunset seascape shaped like a profile",
    title: "Tidewater",
    subtitle: "Long Player",
    meta: [
      { label: "Year", value: "2019" },
      { label: "Producer", value: "Ada Ferrow" },
      { label: "Length", value: "3:42" },
    ],
  },
  {
    src: `${R2}/821d815affa6496c39cbdeeec7a84603.jpg`,
    alt: "Double-exposure portrait blended with a city skyline at dusk",
    title: "Nightshift",
    subtitle: "Long Player",
    meta: [
      { label: "Year", value: "2021" },
      { label: "Producer", value: "Kell Mora" },
      { label: "Length", value: "4:08" },
    ],
  },
  {
    src: `${R2}/937438c560ada1c83317f2c11b3454b0.jpg`,
    alt: "Motion-blurred side-profile portrait against a deep orange backdrop",
    title: "Overexposed",
    subtitle: "Single",
    meta: [
      { label: "Year", value: "2018" },
      { label: "Producer", value: "Juno Vale" },
      { label: "Length", value: "2:57" },
    ],
  },
  {
    src: `${R2}/98f89cb9994f5c382ab964062c4039db.jpg`,
    alt: "Figure holding a racket that dissolves into a swirling cloud at dusk",
    title: "Slow Bloom",
    subtitle: "EP",
    meta: [
      { label: "Year", value: "2022" },
      { label: "Producer", value: "Rue Alcott" },
      { label: "Length", value: "3:15" },
    ],
  },
  {
    src: `${R2}/ddcbee38be8b7274e19e132d7ab35b53.jpg`,
    alt: "Hand gesture with a cutout of a bird flying through the fingers",
    title: "Open Palm",
    subtitle: "Single",
    meta: [
      { label: "Year", value: "2020" },
      { label: "Producer", value: "Ada Ferrow" },
      { label: "Length", value: "3:01" },
    ],
  },
  {
    src: UNSPLASH("1470071459604-3b5ec3a7fe05"),
    alt: "Fog rolling through a forested valley at first light",
    title: "Low Country",
    subtitle: "Long Player",
    meta: [
      { label: "Year", value: "2017" },
      { label: "Producer", value: "Sim Oyo" },
      { label: "Length", value: "5:20" },
    ],
  },
  {
    src: UNSPLASH("1500534314209-a25ddb2bd429"),
    alt: "Sunlit dune ridge under a hard blue sky",
    title: "Dry Season",
    subtitle: "EP",
    meta: [
      { label: "Year", value: "2016" },
      { label: "Producer", value: "Juno Vale" },
      { label: "Length", value: "2:44" },
    ],
  },
  {
    src: UNSPLASH("1441974231531-c6227db76b6e"),
    alt: "Sunlight breaking through a dense stand of trees",
    title: "Understory",
    subtitle: "Single",
    meta: [
      { label: "Year", value: "2023" },
      { label: "Producer", value: "Kell Mora" },
      { label: "Length", value: "3:38" },
    ],
  },
  {
    src: UNSPLASH("1493246507139-91e8fad9978e"),
    alt: "Pastel abstract of coloured smoke against a pale ground",
    title: "Paper Lantern",
    subtitle: "Single",
    meta: [
      { label: "Year", value: "2021" },
      { label: "Producer", value: "Rue Alcott" },
      { label: "Length", value: "2:19" },
    ],
  },
  {
    src: UNSPLASH("1501785888041-af3ef285b470"),
    alt: "Mountain lake mirroring a ridgeline at dusk",
    title: "Still Water",
    subtitle: "Long Player",
    meta: [
      { label: "Year", value: "2015" },
      { label: "Producer", value: "Ada Ferrow" },
      { label: "Length", value: "4:51" },
    ],
  },
  {
    src: UNSPLASH("1465101162946-4377e57745c3"),
    alt: "Long exposure of light trails over a dark landscape",
    title: "Third Rail",
    subtitle: "EP",
    meta: [
      { label: "Year", value: "2024" },
      { label: "Producer", value: "Sim Oyo" },
      { label: "Length", value: "3:07" },
    ],
  },
  {
    src: UNSPLASH("1519681393784-d120267933ba"),
    alt: "Snow-covered peak lit by a cold morning sun",
    title: "Undertow",
    subtitle: "Single",
    meta: [
      { label: "Year", value: "2020" },
      { label: "Producer", value: "Juno Vale" },
      { label: "Length", value: "3:29" },
    ],
  },
];
 
// ONLY DEFAULT EXPORT WILL BE TREATED AS A DEMO
export default function DemoOne() {
  return (
    <div className="w-full overflow-hidden bg-background py-6">
      <CoverflowCarousel slides={SLIDES} showCaption />
    </div>
  );
}

```

Install NPM dependencies:
```bash
lucide-react
```

Implementation Guidelines
 1. Analyze the component structure and identify all required dependencies
 2. Review the component's argumens and state
 3. Identify any required context providers or hooks and install them
 4. Questions to Ask
 - What data/props will be passed to this component?
 - Are there any specific state management requirements?
 - Are there any required assets (images, icons, etc.)?
 - What is the expected responsive behavior?
 - What is the best place to use this component in the app?

Steps to integrate
 0. Copy paste all the code above in the correct directories
 1. Install external dependencies
 2. Fill image assets with Unsplash stock images you know exist
 3. Use lucide-react icons for svgs or logos if component requires them
~~~~~

## 2. Rally wordmark footer

Request: "the footer so something like this please https://21st.dev/@kedhareswer/components/rally-wordmark-footer"

No prompt text was pasted, only the link: https://21st.dev/@kedhareswer/components/rally-wordmark-footer
The component's source code was locked on 21st.dev, so the footer was recreated from its live preview.

## 3. Edge Blur Marquee Hero

Request: "use this for the hero section please but make sure the details and everthing are good and correct."

~~~~~text
You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:
```tsx
edge-blur-marquee-hero.tsx
"use client"

import * as React from "react"
import { useEffect, useRef, useState } from "react"

/**
 * Edge Blur Marquee Hero by Cycloto (https://cycloto.com)
 *
 * A full-screen hero with up to three endless rows of images drifting
 * sideways, each in its own direction. The middle stays crisp; toward the
 * edges the rows curve into a tunnel and melt like liquid: cards flare
 * taller, smear outward, blur and split into rainbow streaks. A headline,
 * subheadline and button (or your own children) sit in the middle on a soft
 * blurred backdrop.
 *
 * Drawn with WebGL in a single pass. If WebGL is missing (or an image host
 * blocks cross-origin use) a simple flat marquee is shown instead.
 * No dependencies besides React. White by default; every colour is a
 * prop (background, backdropColor, headlineColor, subheadlineColor,
 * buttonColor, buttonTextColor) and accepts any CSS colour or theme variable.
 *
 * Images must allow cross-origin use (CORS), e.g. Unsplash or your own CDN.
 */

export interface EdgeBlurMarqueeImage {
  src: string
  alt?: string
}

export interface EdgeBlurMarqueeHeroProps {
  /** One list of images, spread across the rows (each row starts at a different picture). */
  images?: EdgeBlurMarqueeImage[]
  /** Or one list per row (up to 3). Empty rows reuse the first list. Wins over `images`. */
  rowImages?: EdgeBlurMarqueeImage[][]
  /** Number of rows, 1–3. */
  rows?: number
  /** Direction per row. Default: middle row moves against the other two. */
  directions?: Array<"ltr" | "rtl">
  /** Repeat the rows above and below to fill very tall screens. */
  repeatRows?: boolean
  /** Drift speed in px per second (0 = still). */
  speed?: number
  /** Drag or swipe the rows (flick to throw them). */
  draggable?: boolean
  /** A drag moves the row under the pointer, or all rows together. */
  dragMode?: "row" | "all"
  /** Slow the rows to a stop while the pointer is over the hero. */
  hoverPause?: boolean

  /** Card size in px (desktop). */
  cardWidth?: number
  cardHeight?: number
  /** Card size in px when the hero is under 810px wide. */
  phoneCardWidth?: number
  phoneCardHeight?: number
  /** Space between cards in a row, and between rows, in px. */
  cardGap?: number
  rowGap?: number
  /** Card corner radius in px. */
  radius?: number

  /** Width of the clear middle, in % of half the width (0–95). */
  sharp?: number
  /** How much the rows bend into a tunnel at the sides, in %. */
  curve?: number
  /** How far the edge cards sink back, in %. */
  depth?: number
  /** Blur near the edges in px. */
  blur?: number
  /** How much edge cards flare taller, in %. */
  stretch?: number
  /** How far edge cards melt outward, in %. */
  smear?: number
  /** Rainbow colour split in the smear, in %. */
  rainbow?: number
  /** Gentle ripple in the melted edges, in % (0 = still). */
  wobble?: number
  /** Fade at the left/right sides and at the top/bottom, in %. */
  sideFade?: number
  edgeFade?: number

  /** Soft blurred panel behind the text so it stays readable. */
  backdrop?: boolean
  backdropShape?: "rect" | "oval"
  /** Panel size in % of the hero. */
  backdropWidth?: number
  backdropHeight?: number
  /** How soft the panel edges are, in % (0–50). */
  backdropSoftness?: number
  /** Panel opacity in % and backdrop blur in px. */
  backdropOpacity?: number
  backdropBlur?: number

  headline?: string
  /** Tag for the headline: h1 for a page hero, h2 inside a page. */
  headlineAs?: "h1" | "h2" | "p"
  subheadline?: string
  /** Leave empty to hide the button. */
  buttonText?: string
  buttonHref?: string
  buttonNewTab?: boolean
  /** Max width of the text block in px. */
  contentWidth?: number
  /** Headline size on screens under 810px, in % of the desktop size. */
  phoneTextScale?: number
  /** Replace the headline, subheadline and button with your own content. */
  children?: React.ReactNode

  /** Colours. Any CSS colour, e.g. "#FFFFFF", "rgb(...)" or "var(--background)". */
  background?: string
  /** Colour of the soft panel behind the text. Defaults to `background`. */
  backdropColor?: string
  headlineColor?: string
  subheadlineColor?: string
  buttonColor?: string
  buttonTextColor?: string

  className?: string
  style?: React.CSSProperties
}

// ---------- small helpers ----------

function mod(n: number, m: number) {
  return ((n % m) + m) % m
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

function rotate<T>(list: T[], by: number) {
  if (!list.length) return list
  const k = mod(by, list.length)
  return list.slice(k).concat(list.slice(0, k))
}

// Live "prefers-reduced-motion" value (updates if the user changes it).
function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return reduced
}

// True while at least a sliver of the element is on screen.
function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.05,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return inView
}

// Console warnings, each shown once per page.
const warned = new Set<string>()
function warnOnce(key: string, msg: string) {
  if (warned.has(key)) return
  warned.add(key)
  console.warn("[EdgeBlurMarqueeHero] " + msg)
}

// ---------- WebGL ----------

const VERT = "attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }"

// All rows are drawn in one pass. For every pixel we work out where it would
// be on flat, undistorted rows (warp), find the row and card that point lands
// on, and read that card from one big texture (the atlas). Near the edges we
// take 12 samples with slightly different warp per colour: liquid smear,
// blur and rainbow streaks.
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uCard; uniform vec2 uGrid;
uniform vec4 uPos; uniform vec4 uCnt; uniform vec4 uOff;
uniform float uRows; uniform float uPitch; uniform float uStep; uniform float uRadius;
uniform float uBlur; uniform float uStretch; uniform float uSmear; uniform float uRainbow;
uniform float uFade; uniform float uFadeY; uniform float uTime; uniform float uWobble;
uniform float uEdge; uniform float uStart; uniform float uDepth; uniform float uCurve; uniform float uRepeat;
uniform sampler2D uTex;
float pick(vec4 v, float r) { return r < 0.5 ? v.x : (r < 1.5 ? v.y : (r < 2.5 ? v.z : v.w)); }
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 card(vec2 q) {
  vec2 c = uRes * 0.5;
  float dy = q.y - c.y;
  float rr = floor(dy / uPitch + uRows * 0.5);
  if (uRepeat < 0.5 && (rr < 0.0 || rr > uRows - 1.0)) return vec4(0.0);
  float rc = (rr - (uRows - 1.0) * 0.5) * uPitch;
  float r = rr - uRows * floor((rr + 0.5) / uRows);
  float f = (q.x - c.x) / uStep + pick(uPos, r);
  float s = floor(f + 0.5);
  vec2 l = vec2((f - s) * uStep, dy - rc);
  float a = clamp(0.5 - box(l, uCard * 0.5, uRadius), 0.0, 1.0);
  if (a <= 0.0) return vec4(0.0);
  float cnt = max(pick(uCnt, r), 1.0);
  float idx = floor(mod(s + 0.5, cnt)) + pick(uOff, r);
  float col = floor(mod(idx + 0.5, uGrid.x));
  float row = floor((idx + 0.5) / uGrid.x);
  vec2 uv = clamp(l / uCard + 0.5, 0.002, 0.998);
  vec3 rgb = texture2D(uTex, (vec2(col, row) + uv) / uGrid).rgb;
  return vec4(rgb * a, a);
}
vec2 warp(vec2 d, float k, float e) {
  float e2 = e * e;
  float ny = min(abs(d.y) / max(1.0, uRes.y * 0.5), 1.2);
  float z = 1.0 + uDepth * e2 * k;
  float sy = d.y / (z * (1.0 + uStretch * e2 * k * (0.55 + 0.45 * ny)));
  float sx = d.x * (1.0 - uSmear * e2 * k * 0.35) / z;
  sx += uWobble * e * uCard.x * 0.05 * sin(d.y * 6.0 / uCard.y + uTime * 1.3);
  sy += uWobble * e * uCard.y * 0.03 * sin(d.x * 4.0 / uCard.x - uTime * 1.1);
  return uRes * 0.5 + vec2(sx, sy);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 d0 = p - uRes * 0.5;
  float xn = d0.x / uEdge;
  vec2 d = vec2(d0.x, d0.y / (1.0 + uCurve * xn * xn));
  float e = smoothstep(uStart, 1.1, abs(d.x) / uEdge);
  vec4 col;
  if (e < 0.003) {
    col = card(uRes * 0.5 + d);
  } else {
    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0); float aSum = 0.0;
    float dir = d.x < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 12; i++) {
      float t = float(i) / 11.0;
      float k = 1.0 + (t - 0.5) * uRainbow * 0.9;
      vec2 j = vec2((t - 0.5) * uBlur * e * 2.0 * dir, (fract(t * 7.13) - 0.5) * uBlur * e * 0.7);
      vec4 sm = card(warp(d + j, k, e));
      vec3 w = vec3(1.0 - smoothstep(0.0, 0.55, t), 1.0 - abs(t - 0.5) * 1.8, smoothstep(0.45, 1.0, t));
      w = mix(vec3(1.0), max(w, 0.0), clamp(uRainbow, 0.0, 1.0));
      acc += sm.rgb * w; ws += w; aSum += sm.a;
    }
    col = vec4(acc / max(ws, vec3(0.0001)), aSum / 12.0);
  }
  float fx = p.x / uRes.x;
  float fy = p.y / uRes.y;
  float fd = max(uFade, 0.0001);
  float fe = max(uFadeY, 0.0001);
  col *= smoothstep(0.0, fd, fx) * smoothstep(0.0, fd, 1.0 - fx);
  col *= smoothstep(0.0, fe, fy) * smoothstep(0.0, fe, 1.0 - fy);
  gl_FragColor = col;
}
`

const UNIFORMS = [
  "uRes", "uCard", "uGrid", "uPos", "uCnt", "uOff", "uRows", "uPitch", "uStep", "uRadius",
  "uBlur", "uStretch", "uSmear", "uRainbow", "uFade", "uFadeY", "uTime", "uWobble", "uEdge",
  "uStart", "uDepth", "uCurve", "uRepeat", "uTex",
] as const

interface GLState {
  gl: WebGLRenderingContext
  prog: WebGLProgram
  vs: WebGLShader
  fs: WebGLShader
  buf: WebGLBuffer
  tex: WebGLTexture
  u: Record<string, WebGLUniformLocation | null>
  maxTex: number
}

interface GLParts {
  prog?: WebGLProgram | null
  vs?: WebGLShader | null
  fs?: WebGLShader | null
  buf?: WebGLBuffer | null
  tex?: WebGLTexture | null
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

// Frees everything the GPU holds for this component. Safe with missing parts
// (used when setup fails and when the component unmounts).
function freeGL(gl: WebGLRenderingContext, parts: GLParts) {
  if (gl.isContextLost()) return
  gl.useProgram(null) // a program still in use is only freed once released
  if (parts.prog) {
    if (parts.vs) gl.detachShader(parts.prog, parts.vs)
    if (parts.fs) gl.detachShader(parts.prog, parts.fs)
    gl.deleteProgram(parts.prog)
  }
  if (parts.vs) gl.deleteShader(parts.vs)
  if (parts.fs) gl.deleteShader(parts.fs)
  if (parts.buf) gl.deleteBuffer(parts.buf)
  if (parts.tex) gl.deleteTexture(parts.tex)
}

function initGL(canvas: HTMLCanvasElement): GLState | null {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true })
  if (!gl) return null
  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  const prog = vs && fs ? gl.createProgram() : null
  if (!vs || !fs || !prog) {
    freeGL(gl, { vs, fs, prog })
    return null
  }
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    freeGL(gl, { vs, fs, prog })
    return null
  }
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  const tex = gl.createTexture()
  if (!buf || !tex) {
    freeGL(gl, { vs, fs, prog, buf, tex })
    return null
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, "aPos")
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  const u: Record<string, WebGLUniformLocation | null> = {}
  UNIFORMS.forEach((n) => (u[n] = gl.getUniformLocation(prog, n)))
  const maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048)
  return { gl, prog, vs, fs, buf, tex, u, maxTex }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = () => {
      warnOnce("img:" + src, "Image failed to load (check the URL and CORS): " + src)
      resolve(null)
    }
    img.src = src
  })
}

// Packs every picture (cropped to the card shape) into one canvas.
async function buildAtlas(srcs: string[], ratio: number, maxTex: number) {
  const n = Math.max(1, srcs.length)
  const cols = Math.ceil(Math.sqrt(n))
  const rows = Math.ceil(n / cols)
  let cw = Math.min(720, Math.floor(maxTex / cols))
  let ch = Math.round(cw / ratio)
  if (ch * rows > maxTex) {
    ch = Math.floor(maxTex / rows)
    cw = Math.round(ch * ratio)
  }
  const canvas = document.createElement("canvas")
  canvas.width = cols * cw
  canvas.height = rows * ch
  const ctx = canvas.getContext("2d")
  const imgs = await Promise.all(srcs.map(loadImage))
  if (!ctx) return null
  imgs.forEach((img, i) => {
    const x = (i % cols) * cw
    const y = Math.floor(i / cols) * ch
    if (!img || !img.naturalWidth) {
      ctx.fillStyle = "#808080"
      ctx.fillRect(x, y, cw, ch)
      return
    }
    // "Cover" crop, like object-fit: cover, clipped to its own cell.
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
    const w = img.naturalWidth * s
    const h = img.naturalHeight * s
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, cw, ch)
    ctx.clip()
    ctx.drawImage(img, x + (cw - w) / 2, y + (ch - h) / 2, w, h)
    ctx.restore()
  })
  return { canvas, cols, rows }
}

// ---------- component ----------

export function EdgeBlurMarqueeHero({
  images = [],
  rowImages,
  rows = 3,
  directions = ["ltr", "rtl", "ltr"],
  repeatRows = false,
  speed = 36,
  draggable = true,
  dragMode = "row",
  hoverPause = false,
  cardWidth = 360,
  cardHeight = 270,
  phoneCardWidth = 170,
  phoneCardHeight = 130,
  cardGap = 28,
  rowGap = 28,
  radius = 22,
  sharp = 52,
  curve = 90,
  depth = 70,
  blur = 18,
  stretch = 140,
  smear = 55,
  rainbow = 75,
  wobble = 20,
  sideFade = 4,
  edgeFade = 6,
  backdrop = true,
  backdropShape = "rect",
  backdropWidth = 56,
  backdropHeight = 62,
  backdropSoftness = 20,
  backdropOpacity = 92,
  backdropBlur = 10,
  headline = "Motion that melts at the edges",
  headlineAs = "h1",
  subheadline = "Three endless rows of pictures, each drifting its own way. Grab any row and drag it.",
  buttonText = "Start building",
  buttonHref,
  buttonNewTab = false,
  contentWidth = 640,
  phoneTextScale = 60,
  children,
  background = "#FFFFFF",
  backdropColor,
  headlineColor = "#0E0F12",
  subheadlineColor = "#4A4D55",
  buttonColor = "#0E0F12",
  buttonTextColor = "#FFFFFF",
  className = "",
  style,
}: EdgeBlurMarqueeHeroProps) {
  const reduceMotion = useReducedMotion()
  const hintId = "ebm-hint-" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const rowCount = clamp(Math.round(rows || 3), 1, 3)

  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inView = useInView(rootRef)

  // Which pictures each row shows: its own list > the first list (shifted) >
  // `images` (shifted per row).
  const clean = (list?: EdgeBlurMarqueeImage[]) => (list || []).filter((p) => p && p.src)
  const perRow = (rowImages || []).map(clean)
  const firstList = perRow.find((l) => l.length) || clean(images)
  const rowLists: EdgeBlurMarqueeImage[][] = []
  for (let r = 0; r < rowCount; r++) {
    if (perRow[r] && perRow[r].length) rowLists.push(perRow[r])
    else rowLists.push(rotate(firstList, Math.ceil((firstList.length * r) / rowCount)))
  }
  const hasImages = firstList.length > 0
  const counts = rowLists.map((l) => l.length)
  const offsets: number[] = []
  let total = 0
  rowLists.forEach((l) => {
    offsets.push(total)
    total += l.length
  })
  const allSrcs = rowLists.reduce((acc: string[], l) => acc.concat(l.map((p) => p.src)), [])
  const srcKey = allSrcs.join("|")

  // ---- Size ----
  const [size, setSize] = useState({ w: 1200, h: 760 })
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const read = () => {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height })
    }
    read()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(read)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const small = size.w < 810
  const gapY = small ? Math.round(rowGap * 0.6) : rowGap
  const gapX = small ? Math.round(cardGap * 0.6) : cardGap
  const cardW = Math.max(24, small ? phoneCardWidth : cardWidth)
  const cardH = Math.max(24, small ? phoneCardHeight : cardHeight)
  const pitch = cardH + gapY
  // The atlas only needs the shape, rounded so tiny changes do not rebuild it.
  const safeRatio = Math.round(clamp(cardW / cardH, 0.2, 5) * 50) / 50
  const step = cardW + gapX
  // Phones are narrow: measure the melt against at least 300px so the
  // middle stays clear and only the outer edges melt.
  const edgeSpan = Math.max(size.w / 2, 300)

  // ---- Motion state (refs, so nothing re-renders per frame) ----
  // pos[r] = which card of row r sits in the middle; vel[r] in cards/second.
  const posRef = useRef([0.15, 0.55, 0.35, 0])
  const velRef = useRef([0, 0, 0, 0])
  const hoveredRef = useRef(false)
  const dragRef = useRef({
    active: false,
    rows: [] as number[],
    x: 0,
    starts: [] as number[],
    lastX: 0,
    lastT: 0,
    v: 0,
  })
  const [dragging, setDragging] = useState(false)

  // WebGL: null = not tried yet, false = not available (flat fallback).
  const [glOk, setGlOk] = useState<boolean | null>(null)
  const glRef = useRef<GLState | null>(null)
  const atlasRef = useRef<{ cols: number; rows: number } | null>(null)
  const dirty = useRef(true)
  const kickRef = useRef<(() => void) | null>(null)
  const flatRow0 = useRef<HTMLDivElement>(null)
  const flatRow1 = useRef<HTMLDivElement>(null)
  const flatRow2 = useRef<HTMLDivElement>(null)
  const flatRowRefs = [flatRow0, flatRow1, flatRow2]
  const flat = glOk === false

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const state = initGL(canvas)
    glRef.current = state
    setGlOk(!!state)
    if (!state) {
      warnOnce("nogl", "WebGL is not available, showing the simple version without the edge effect.")
      return
    }
    const onLost = (e: Event) => {
      e.preventDefault()
      glRef.current = null
      setGlOk(false)
    }
    canvas.addEventListener("webglcontextlost", onLost)
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost)
      freeGL(state.gl, state) // free GPU memory on unmount
      glRef.current = null
    }
  }, [])

  // (Re)build the picture atlas when the pictures or card shape change.
  useEffect(() => {
    const state = glRef.current
    if (!glOk || !state || !allSrcs.length) return
    let cancelled = false
    buildAtlas(allSrcs, safeRatio, state.maxTex).then((atlas) => {
      if (cancelled || !atlas || !glRef.current) return
      const gl = state.gl
      gl.bindTexture(gl.TEXTURE_2D, state.tex)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      // An image from a host without CORS "taints" the canvas and makes this
      // upload throw. That is expected, so switch to the flat fallback.
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas)
      } catch (err) {
        warnOnce("upload:" + srcKey, "Images are not CORS-enabled, showing the simple version. " + String(err))
        setGlOk(false)
        return
      }
      atlasRef.current = { cols: atlas.cols, rows: atlas.rows }
      dirty.current = true
      if (kickRef.current) kickRef.current()
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glOk, srcKey, safeRatio])

  // Everything the frame loop needs, refreshed on every render.
  const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1
  const params = {
    w: size.w,
    h: size.h,
    cardW,
    cardH,
    step,
    pitch,
    radius,
    rowCount,
    counts,
    offsets,
    dirs: directions,
    speed: reduceMotion ? 0 : speed,
    hoverPause,
    wobble: reduceMotion ? 0 : wobble,
    edgeSpan,
    repeatRows,
    sharp,
    curve,
    depth,
    blur,
    stretch,
    smear,
    rainbow,
    sideFade,
    edgeFade,
  }
  const paramsRef = useRef(params)
  paramsRef.current = params
  useEffect(() => {
    dirty.current = true
    if (kickRef.current) kickRef.current()
  })

  // Frame loop: moves the rows and draws them. Runs only while on screen;
  // off screen it draws a single frame on demand.
  useEffect(() => {
    if (glOk === null) return
    let raf = 0
    let alive = true
    let last = 0

    const draw = (time: number) => {
      const pr = paramsRef.current
      const pos = posRef.current
      if (glOk === false) {
        // Flat fallback: slide each row with a CSS transform.
        for (let r = 0; r < pr.rowCount; r++) {
          const el = flatRowRefs[r].current
          const n = pr.counts[r] || 1
          if (!el) continue
          const c0 = Math.ceil(pr.w / (2 * n * pr.step)) + 1
          const t = pr.w / 2 - pr.cardW / 2 - (mod(pos[r], n) + c0 * n) * pr.step
          el.style.transform = `translateX(${t.toFixed(2)}px)`
        }
        return true
      }
      const state = glRef.current
      const atlas = atlasRef.current
      const canvas = canvasRef.current
      if (!state || !atlas || !canvas) return false
      const W = Math.max(1, Math.round(pr.w * dpr))
      const H = Math.max(1, Math.round(pr.h * dpr))
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      const { gl, u } = state
      gl.viewport(0, 0, W, H)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(u.uRes, W, H)
      gl.uniform2f(u.uCard, pr.cardW * dpr, pr.cardH * dpr)
      gl.uniform2f(u.uGrid, atlas.cols, atlas.rows)
      gl.uniform4f(u.uPos, pos[0], pos[1], pos[2], pos[3])
      gl.uniform4f(u.uCnt, pr.counts[0] || 1, pr.counts[1] || 1, pr.counts[2] || 1, 1)
      gl.uniform4f(u.uOff, pr.offsets[0] || 0, pr.offsets[1] || 0, pr.offsets[2] || 0, 0)
      gl.uniform1f(u.uRows, pr.rowCount)
      gl.uniform1f(u.uPitch, pr.pitch * dpr)
      gl.uniform1f(u.uStep, pr.step * dpr)
      gl.uniform1f(u.uRadius, Math.min(pr.radius, pr.cardW / 2, pr.cardH / 2) * dpr)
      gl.uniform1f(u.uBlur, pr.blur * dpr)
      gl.uniform1f(u.uStretch, pr.stretch / 100)
      gl.uniform1f(u.uDepth, pr.depth / 100)
      gl.uniform1f(u.uCurve, pr.curve / 100)
      gl.uniform1f(u.uRepeat, pr.repeatRows ? 1 : 0)
      gl.uniform1f(u.uSmear, pr.smear / 100)
      gl.uniform1f(u.uRainbow, pr.rainbow / 100)
      gl.uniform1f(u.uFade, pr.sideFade / 100)
      gl.uniform1f(u.uFadeY, pr.edgeFade / 100)
      gl.uniform1f(u.uTime, time / 1000)
      gl.uniform1f(u.uWobble, pr.wobble / 100)
      gl.uniform1f(u.uEdge, pr.edgeSpan * dpr)
      gl.uniform1f(u.uStart, clamp(pr.sharp / 100, 0, 0.95))
      gl.uniform1i(u.uTex, 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      return true
    }

    const advance = (time: number) => {
      const pr = paramsRef.current
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0
      last = time
      const pos = posRef.current
      const vel = velRef.current
      const drag = dragRef.current
      const ease = 1 - Math.exp(-dt * 2.5)
      let moved = false
      for (let r = 0; r < pr.rowCount; r++) {
        if (drag.active && drag.rows.indexOf(r) >= 0) continue
        const sign = pr.dirs[r] === "rtl" ? 1 : -1
        const paused = pr.hoverPause && hoveredRef.current
        const target = paused ? 0 : (sign * pr.speed) / Math.max(1, pr.step)
        vel[r] += (target - vel[r]) * ease
        if (Math.abs(vel[r]) > 0.00001) {
          pos[r] += vel[r] * dt
          moved = true
        }
      }
      return moved || drag.active
    }

    const loop = (time: number) => {
      if (!alive) return
      const moved = advance(time)
      if (moved || dirty.current || paramsRef.current.wobble > 0) {
        if (draw(time)) dirty.current = false
      }
      raf = requestAnimationFrame(loop)
    }
    // Paused (off screen): draw one frame when something changes,
    // retrying until the pictures have loaded.
    const kick = () => {
      if (inView) return
      cancelAnimationFrame(raf)
      const once = () => {
        if (!alive) return
        if (draw(performance.now())) dirty.current = false
        else raf = requestAnimationFrame(once)
      }
      raf = requestAnimationFrame(once)
    }
    kickRef.current = kick
    if (inView) raf = requestAnimationFrame(loop)
    else kick()
    return () => {
      alive = false
      kickRef.current = null
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glOk, inView, dpr])

  // ---- Drag / swipe (vertical page scroll on phones still works) ----
  const rowAt = (clientY: number) => {
    const el = rootRef.current
    if (!el) return 0
    const rect = el.getBoundingClientRect()
    const y = clientY - rect.top - rect.height / 2
    const rr = Math.floor(y / pitch + rowCount / 2)
    return repeatRows ? mod(rr, rowCount) : clamp(rr, 0, rowCount - 1)
  }
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || e.button !== 0) return
    if ((e.target as HTMLElement).closest("a,button,input,textarea,select")) return
    const picked = dragMode === "all" ? Array.from({ length: rowCount }, (_, i) => i) : [rowAt(e.clientY)]
    dragRef.current = {
      active: true,
      rows: picked,
      x: e.clientX,
      starts: posRef.current.slice(),
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
    }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d.active) return
    const now = performance.now()
    d.v = d.v * 0.4 + ((e.clientX - d.lastX) / Math.max(1, now - d.lastT)) * 0.6
    d.lastX = e.clientX
    d.lastT = now
    d.rows.forEach((r) => {
      posRef.current[r] = d.starts[r] - (e.clientX - d.x) / step
    })
    dirty.current = true
  }
  const onPointerUp = () => {
    const d = dragRef.current
    if (!d.active) return
    // Let go: the row keeps the swipe speed, then eases back to its drift.
    const fling = clamp((-d.v * 1000) / step, -25, 25)
    const stale = performance.now() - d.lastT > 80
    d.rows.forEach((r) => {
      velRef.current[r] = stale ? 0 : fling
    })
    d.active = false
    setDragging(false)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    const push = e.key === "ArrowRight" ? 4 : -4
    for (let r = 0; r < rowCount; r++) velRef.current[r] += push
  }

  // ---- Text ----
  const scale = small ? clamp(phoneTextScale, 20, 100) / 100 : 1
  const HeadTag = headlineAs
  const hint =
    "Use the Left and Right arrow keys to push the rows of images in that direction." +
    (draggable ? " With a mouse or touch, drag a row sideways to move it." : "")

  // Soft panel behind the text: a rectangle (or oval) whose edges fade out.
  const softPct = clamp(backdropSoftness, 0, 50)
  const edge = (dir: string) =>
    `linear-gradient(${dir}, transparent 0%, #000 ${softPct}%, #000 ${100 - softPct}%, transparent 100%)`
  const panelMask =
    backdropShape === "oval"
      ? `radial-gradient(closest-side, #000 ${100 - softPct * 2}%, transparent 100%)`
      : `${edge("to right")}, ${edge("to bottom")}`
  const panelW = small ? Math.max(backdropWidth, 92) : backdropWidth
  const panelBox: React.CSSProperties = {
    width: `${clamp(panelW, 5, 100)}%`,
    height: `${clamp(backdropHeight, 5, 100)}%`,
    WebkitMaskImage: panelMask,
    maskImage: panelMask,
    // Rectangle = both fades kept only where they overlap.
    WebkitMaskComposite: backdropShape === "oval" ? undefined : "source-in",
    maskComposite: backdropShape === "oval" ? undefined : "intersect",
  }

  // Side and top/bottom fades for the flat version, matching the WebGL one.
  const fadeX = clamp(sideFade, 0, 40)
  const fadeY = clamp(edgeFade, 0, 40)
  const flatMask =
    `linear-gradient(to right, transparent 0%, #000 ${fadeX}%, #000 ${100 - fadeX}%, transparent 100%), ` +
    `linear-gradient(to bottom, transparent 0%, #000 ${fadeY}%, #000 ${100 - fadeY}%, transparent 100%)`

  // Alt texts for screen readers (each picture once).
  const unique: EdgeBlurMarqueeImage[] = []
  rowLists.forEach((l) =>
    l.forEach((p) => {
      if (p.alt && !unique.some((x) => x.alt === p.alt) && unique.length < 30) unique.push(p)
    })
  )

  const showText = !children && (headline || subheadline || buttonText)

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="image marquee"
      aria-label={headline || "Image marquee"}
      aria-describedby={hintId}
      aria-keyshortcuts="ArrowLeft ArrowRight"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => (hoveredRef.current = true)}
      onMouseLeave={() => (hoveredRef.current = false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={
        "relative h-full w-full select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring " +
        className
      }
      style={{
        background,
        touchAction: draggable ? "pan-y" : "auto",
        cursor: draggable ? (dragging ? "grabbing" : "grab") : "default",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ display: flat ? "none" : "block" }}
      />

      {flat && hasImages && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            WebkitMaskImage: flatMask,
            maskImage: flatMask,
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
        >
          {rowLists.map((list, r) => {
            const n = list.length || 1
            const c0 = Math.ceil(size.w / (2 * n * step)) + 1
            const copies = c0 * 2 + 1
            const rc = (r - (rowCount - 1) / 2) * pitch
            const tx = size.w / 2 - cardW / 2 - (mod(posRef.current[r], n) + c0 * n) * step
            const items: React.ReactNode[] = []
            for (let c = 0; c < copies; c++)
              list.forEach((p, i) => {
                const j = c * n + i
                items.push(
                  <img
                    key={j}
                    src={p.src}
                    alt=""
                    draggable={false}
                    className="absolute top-0 max-w-none object-cover"
                    style={{ left: j * step, width: cardW, height: cardH, borderRadius: radius }}
                  />
                )
              })
            return (
              <div
                key={r}
                ref={flatRowRefs[r]}
                className="pointer-events-none absolute left-0"
                style={{
                  top: size.h / 2 + rc - cardH / 2,
                  height: cardH,
                  width: 1,
                  transform: `translateX(${tx.toFixed(2)}px)`,
                }}
              >
                {items}
              </div>
            )
          })}
        </div>
      )}

      {/* Soft panel behind the text */}
      {backdrop && backdropBlur > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            ...panelBox,
            backdropFilter: `blur(${backdropBlur}px)`,
            WebkitBackdropFilter: `blur(${backdropBlur}px)`,
          }}
        />
      )}
      {backdrop && backdropOpacity > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ ...panelBox, background: backdropColor || background, opacity: clamp(backdropOpacity, 0, 100) / 100 }}
        />
      )}

      {/* Headline, subheadline and button, or your own content */}
      {(showText || children) && (
        <div
          className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
          style={{ padding: small ? 20 : 32 }}
        >
          <div
            className="flex w-full flex-col items-center gap-4 text-center"
            style={{ maxWidth: contentWidth }}
          >
            {children ? (
              <div className="pointer-events-auto">{children}</div>
            ) : (
              <>
                {headline ? (
                  <HeadTag
                    className="m-0 font-semibold leading-none tracking-[-0.04em] text-balance"
                    style={{ fontSize: 64 * scale, color: headlineColor }}
                  >
                    {headline}
                  </HeadTag>
                ) : null}
                {subheadline ? (
                  <p
                    className="m-0 max-w-[90%] leading-relaxed text-pretty"
                    style={{ fontSize: small ? 16 : 18, color: subheadlineColor }}
                  >
                    {subheadline}
                  </p>
                ) : null}
                {buttonText ? (
                  <a
                    href={buttonHref || "#"}
                    target={buttonHref && buttonNewTab ? "_blank" : undefined}
                    rel={buttonHref && buttonNewTab ? "noopener noreferrer" : undefined}
                    onClick={buttonHref ? undefined : (e) => e.preventDefault()}
                    className={
                      "pointer-events-auto mt-2 inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium no-underline transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
                      (small ? "px-5 py-3 text-sm" : "px-6 py-3.5 text-base")
                    }
                    style={{ background: buttonColor, color: buttonTextColor }}
                  >
                    {buttonText}
                  </a>
                ) : null}
              </>
            )}
          </div>
        </div>
      )}

      <p id={hintId} className="sr-only">
        {hint}
      </p>

      {unique.length > 0 && (
        <ul className="sr-only" aria-label="Images in the marquee">
          {unique.map((p, i) => (
            <li key={i}>{p.alt}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default EdgeBlurMarqueeHero


demo.tsx
import EdgeBlurMarqueeHero from "@/components/ui/edge-blur-marquee-hero"

const IMG = "https://framerusercontent.com/images/"
const Q = "?scale-down-to=1024"
const pic = (id: string, alt: string) => ({ src: IMG + id + Q, alt })

// One list per row, each row drifting its own way.
const rowImages = [
  [
    pic("9DxzRJHL98Ru0nZ8zbZeLK6dinM.png", "Mountain biker racing down a dusty forest trail"),
    pic("FIwySnT1DKCVw2kuwUIJSLSxh1k.png", "Cyclist speeding through a blurred city street"),
    pic("m1fqbKkmeMCUTqhlgIdGJPSv7w.jpg", "Loaded gravel bike at sunset"),
    pic("HeBduV017Jocnd0lYAS2ZZ3WmNo.jpg", "Man in a white coat on a grassy hill at dusk"),
    pic("yOKcEmsNNdpM3etzXHh7VgrBXM.webp", "Cream retro radio with a copper speaker grille"),
  ],
  [
    pic("f1bj2rjxtwOxXAeYc8bDBxzgLww.jpg", "Man standing in a misty meadow of tall grass"),
    pic("w58wK5SXVLPUYawIHL4sgN1PI.webp", "Rear of a vintage green sports car in soft sunlight"),
    pic("R0QYZgS0diPi4SVOeldPpstDIM.webp", "Figure dissolving into streaks of blue and orange light"),
    pic("cfnT2IkNoBM62R5XMlWoKin0A.png", "Vintage car with tail fins on an open road"),
    pic("a25vuEwK0o7UbP6ExNehX5D3o.jpg", "Black muscle car in an empty car park"),
  ],
  [
    pic("QTf1SjFuEBJuqdC9nPt7GKeOn4c.jpg", "Hooded hiker facing a foggy pine forest"),
    pic("f2Hiv3rPl9FINhAf2tO1Qlb6n4.jpg", "Black sports car driving on a highway"),
    pic("0EH6BsMJwWJo52gJrUr9CXR1eMY.jpg", "Blue, pink and red light gradient"),
    pic("zE5ZDlL9Adr7j8fxYybXVmmkSUE.jpg", "Silver sports car in a dark garage"),
    pic("HKLy8oDLBssZVPQWN6PCuugCjug.jpg", "Colourful soft abstract gradient"),
  ],
]

const settings = {
  rows: 3,
  speed: 36,
  draggable: true,
  hoverPause: false,
  cardWidth: 360,
  cardHeight: 270,
  cardGap: 28,
  rowGap: 28,
  radius: 22,
  sharp: 52,
  curve: 90,
  depth: 70,
  blur: 18,
  stretch: 140,
  smear: 55,
  rainbow: 75,
  wobble: 20,
  backdrop: true,
  backdropOpacity: 92,
  backdropBlur: 10,
  headline: "Motion that melts at the edges",
  subheadline: "Three endless rows of pictures, each drifting its own way. Grab any row and drag it.",
  buttonText: "Start building",
  background: "#FFFFFF",
  headlineColor: "#0E0F12",
  subheadlineColor: "#4A4D55",
  buttonColor: "#0E0F12",
  buttonTextColor: "#FFFFFF",
}

export default function Demo(props: Partial<typeof settings>) {
  const s = { ...settings, ...props }
  return (
    <div className="h-screen min-h-[640px] w-full">
      <EdgeBlurMarqueeHero rowImages={rowImages} {...s} />
    </div>
  )
}

```

Implementation Guidelines
 1. Analyze the component structure and identify all required dependencies
 2. Review the component's argumens and state
 3. Identify any required context providers or hooks and install them
 4. Questions to Ask
 - What data/props will be passed to this component?
 - Are there any specific state management requirements?
 - Are there any required assets (images, icons, etc.)?
 - What is the expected responsive behavior?
 - What is the best place to use this component in the app?

Steps to integrate
 0. Copy paste all the code above in the correct directories
 1. Install external dependencies
 2. Fill image assets with Unsplash stock images you know exist
 3. Use lucide-react icons for svgs or logos if component requires them
~~~~~
