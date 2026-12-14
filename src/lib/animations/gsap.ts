import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register GSAP plugins (call this once in your app initialization)
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * =============================================================================
 * GSAP Animation Utilities
 * =============================================================================
 * Reusable animation functions for common UI elements.
 * All functions are designed to work with refs and can be called in useEffect.
 *
 * USAGE EXAMPLE:
 * ```tsx
 * "use client";
 * import { useRef, useEffect } from "react";
 * import { animateTitle, animateInView } from "@/lib/animations/gsap";
 *
 * export function MyComponent() {
 *   const titleRef = useRef<HTMLHeadingElement>(null);
 *   const cardRef = useRef<HTMLDivElement>(null);
 *
 *   useEffect(() => {
 *     if (titleRef.current) {
 *       animateTitle(titleRef.current);
 *     }
 *     if (cardRef.current) {
 *       animateInView(cardRef.current);
 *     }
 *   }, []);
 *
 *   return (
 *     <>
 *       <h1 ref={titleRef}>Hello World</h1>
 *       <div ref={cardRef}>Card content</div>
 *     </>
 *   );
 * }
 * ```
 */

export interface AnimationOptions {
  duration?: number;
  delay?: number;
  ease?: string;
  onComplete?: () => void;
}

/**
 * Animate title elements with a fade-up effect
 *
 * @example
 * const titleRef = useRef<HTMLHeadingElement>(null);
 * useEffect(() => {
 *   if (titleRef.current) animateTitle(titleRef.current);
 * }, []);
 * <h1 ref={titleRef}>Welcome</h1>
 */
export function animateTitle(
  element: HTMLElement,
  options: AnimationOptions = {}
): gsap.core.Tween {
  const { duration = 1, delay = 0, ease = "power3.out", onComplete } = options;

  gsap.set(element, { opacity: 0, y: 50 });

  return gsap.to(element, {
    opacity: 1,
    y: 0,
    duration,
    delay,
    ease,
    onComplete,
  });
}

/**
 * Animate image elements with a scale and fade effect
 *
 * @example
 * const imageRef = useRef<HTMLImageElement>(null);
 * useEffect(() => {
 *   if (imageRef.current) animateImage(imageRef.current);
 * }, []);
 * <img ref={imageRef} src="/hero.jpg" alt="Hero" />
 */
export function animateImage(
  element: HTMLElement,
  options: AnimationOptions = {}
): gsap.core.Tween {
  const { duration = 1.2, delay = 0, ease = "power2.out", onComplete } = options;

  gsap.set(element, { opacity: 0, scale: 1.1 });

  return gsap.to(element, {
    opacity: 1,
    scale: 1,
    duration,
    delay,
    ease,
    onComplete,
  });
}

/**
 * Animate button elements with a pop effect
 *
 * @example
 * const buttonRef = useRef<HTMLButtonElement>(null);
 * useEffect(() => {
 *   if (buttonRef.current) animateButton(buttonRef.current);
 * }, []);
 * <button ref={buttonRef}>Click Me</button>
 */
export function animateButton(
  element: HTMLElement,
  options: AnimationOptions = {}
): gsap.core.Tween {
  const { duration = 0.6, delay = 0, ease = "back.out(1.7)", onComplete } = options;

  gsap.set(element, { opacity: 0, scale: 0.8 });

  return gsap.to(element, {
    opacity: 1,
    scale: 1,
    duration,
    delay,
    ease,
    onComplete,
  });
}

/**
 * Animate elements when they come into view (scroll-triggered)
 *
 * @example
 * const sectionRef = useRef<HTMLDivElement>(null);
 * useEffect(() => {
 *   if (sectionRef.current) animateInView(sectionRef.current);
 * }, []);
 * <section ref={sectionRef}>Content appears on scroll</section>
 */
export function animateInView(
  element: HTMLElement,
  options: AnimationOptions & {
    start?: string;
    markers?: boolean;
  } = {}
): gsap.core.Tween {
  const {
    duration = 1,
    delay = 0,
    ease = "power3.out",
    start = "top 80%",
    markers = false,
    onComplete,
  } = options;

  gsap.set(element, { opacity: 0, y: 60 });

  return gsap.to(element, {
    opacity: 1,
    y: 0,
    duration,
    delay,
    ease,
    onComplete,
    scrollTrigger: {
      trigger: element,
      start,
      markers,
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Animate progress bar with scroll-linked progress
 *
 * @example
 * const progressRef = useRef<HTMLDivElement>(null);
 * useEffect(() => {
 *   if (progressRef.current) {
 *     animateProgressBar(progressRef.current, { targetProgress: 75 });
 *   }
 * }, []);
 * <div className="h-2 bg-gray-200">
 *   <div ref={progressRef} className="h-full bg-blue-500" style={{ width: 0 }} />
 * </div>
 */
export function animateProgressBar(
  element: HTMLElement,
  options: AnimationOptions & {
    targetProgress?: number; // 0-100
  } = {}
): gsap.core.Tween {
  const {
    duration = 1.5,
    delay = 0,
    ease = "power2.out",
    targetProgress = 100,
    onComplete,
  } = options;

  return gsap.to(element, {
    width: `${targetProgress}%`,
    duration,
    delay,
    ease,
    onComplete,
  });
}

/**
 * Stagger animation for multiple child elements
 *
 * @example
 * const listRef = useRef<HTMLUListElement>(null);
 * useEffect(() => {
 *   if (listRef.current) {
 *     animateStagger(listRef.current, "li");
 *   }
 * }, []);
 * <ul ref={listRef}>
 *   <li>Item 1</li>
 *   <li>Item 2</li>
 *   <li>Item 3</li>
 * </ul>
 */
export function animateStagger(
  container: HTMLElement,
  childSelector: string,
  options: AnimationOptions & {
    stagger?: number;
  } = {}
): gsap.core.Tween {
  const {
    duration = 0.8,
    delay = 0,
    ease = "power3.out",
    stagger = 0.1,
    onComplete,
  } = options;

  const children = container.querySelectorAll(childSelector);

  gsap.set(children, { opacity: 0, y: 30 });

  return gsap.to(children, {
    opacity: 1,
    y: 0,
    duration,
    delay,
    ease,
    stagger,
    onComplete,
  });
}

/**
 * Kill all ScrollTrigger instances (useful for cleanup)
 */
export function killAllScrollTriggers(): void {
  ScrollTrigger.getAll().forEach((trigger: ScrollTrigger) => trigger.kill());
}

/**
 * Refresh ScrollTrigger (call after dynamic content changes)
 */
export function refreshScrollTrigger(): void {
  ScrollTrigger.refresh();
}

/**
 * Layer 1 (Lightswind + Six2Eight): Blur + upward slide reveal for headings/text
 */
export function animateTextReveal(
  element: HTMLElement,
  options: AnimationOptions & { y?: number; blur?: number; scrollTrigger?: boolean } = {}
): gsap.core.Tween {
  const {
    duration = 0.85,
    delay = 0,
    ease = "power3.out",
    y = 32,
    blur = 8,
    scrollTrigger = false,
    onComplete,
  } = options;

  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return gsap.set(element, { opacity: 1, y: 0, filter: "blur(0px)" }) as unknown as gsap.core.Tween;
  }

  gsap.set(element, { opacity: 0, y, filter: `blur(${blur}px)` });

  return gsap.to(element, {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    duration,
    delay,
    ease,
    onComplete,
    ...(scrollTrigger
      ? {
          scrollTrigger: {
            trigger: element,
            start: "top 85%",
            once: true,
          },
        }
      : {}),
  });
}

/**
 * Layer 3 (Lightswind): Scroll-linked multi-layer parallax depth
 */
export function animateParallax(
  element: HTMLElement,
  options: { yPercent?: number; xPercent?: number; trigger?: HTMLElement; scrub?: number | boolean } = {}
): gsap.core.Tween {
  const { yPercent = -12, xPercent = 0, trigger = element, scrub = 1 } = options;

  return gsap.to(element, {
    yPercent,
    xPercent,
    ease: "none",
    scrollTrigger: {
      trigger,
      start: "top bottom",
      end: "bottom top",
      scrub,
    },
  });
}

/**
 * Layer 5 (Six2Eight): Smooth ScrollTrigger number count-up
 */
export function animateCounter(
  element: HTMLElement,
  targetValue: number,
  options: { duration?: number; suffix?: string; prefix?: string; decimals?: number } = {}
): gsap.core.Tween {
  const { duration = 1.8, suffix = "", prefix = "", decimals = 0 } = options;
  const counter = { val: 0 };

  return gsap.to(counter, {
    val: targetValue,
    duration,
    ease: "power2.out",
    scrollTrigger: {
      trigger: element,
      start: "top 85%",
      once: true,
    },
    onUpdate: () => {
      const formatted =
        decimals > 0
          ? counter.val.toFixed(decimals)
          : Math.round(counter.val).toLocaleString();
      element.textContent = `${prefix}${formatted}${suffix}`;
    },
  });
}

/**
 * Layer 3 (Lightswind): Scroll-driven timeline progress line & step stagger
 */
export function animateScrollTimeline(
  container: HTMLElement,
  lineElement: HTMLElement | null,
  stepSelector: string
): gsap.Context {
  return gsap.context(() => {
    if (lineElement) {
      gsap.fromTo(
        lineElement,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top 75%",
            end: "bottom 65%",
            scrub: 0.8,
          },
        }
      );
    }

    const steps = container.querySelectorAll(stepSelector);
    if (steps.length) {
      gsap.from(steps, {
        opacity: 0,
        y: 36,
        duration: 0.75,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: container,
          start: "top 80%",
          once: true,
        },
      });
    }
  }, container);
}

/**
 * Layer 4 (FeralUI + 21st.dev): Tactile 3D tilt-reactive card hover
 * Returns a cleanup function to remove event listeners.
 */
export function animateCardTilt(
  card: HTMLElement,
  options: { maxTilt?: number; scale?: number } = {}
): () => void {
  const { maxTilt = 6, scale = 1.015 } = options;

  const handleMouseMove = (e: MouseEvent) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(card, {
      rotateY: x * maxTilt * 2,
      rotateX: -y * maxTilt * 2,
      scale,
      transformPerspective: 900,
      duration: 0.35,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    gsap.to(card, {
      rotateY: 0,
      rotateX: 0,
      scale: 1,
      duration: 0.5,
      ease: "power3.out",
    });
  };

  card.addEventListener("mousemove", handleMouseMove);
  card.addEventListener("mouseleave", handleMouseLeave);

  return () => {
    card.removeEventListener("mousemove", handleMouseMove);
    card.removeEventListener("mouseleave", handleMouseLeave);
  };
}

/**
 * Layer 4 (FeralUI): Subtle magnetic pointer-follow pull for CTA buttons
 * Returns a cleanup function.
 */
export function animateMagnetic(
  element: HTMLElement,
  strength: number = 0.25
): () => void {
  const handleMouseMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;

    gsap.to(element, {
      x,
      y,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    gsap.to(element, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "elastic.out(1, 0.4)",
    });
  };

  element.addEventListener("mousemove", handleMouseMove);
  element.addEventListener("mouseleave", handleMouseLeave);

  return () => {
    element.removeEventListener("mousemove", handleMouseMove);
    element.removeEventListener("mouseleave", handleMouseLeave);
  };
}

/**
 * Layer 4 (21st.dev): Seamless infinite horizontal marquee with pause-on-hover
 */
export function animateMarquee(
  track: HTMLElement,
  options: { duration?: number; reverse?: boolean; pauseOnHover?: boolean } = {}
): () => void {
  const { duration = 24, reverse = false, pauseOnHover = true } = options;

  const tween = gsap.fromTo(
    track,
    { xPercent: reverse ? -50 : 0 },
    {
      xPercent: reverse ? 0 : -50,
      duration,
      ease: "none",
      repeat: -1,
    }
  );

  const onEnter = () => pauseOnHover && tween.pause();
  const onLeave = () => pauseOnHover && tween.resume();

  track.addEventListener("mouseenter", onEnter);
  track.addEventListener("mouseleave", onLeave);

  return () => {
    tween.kill();
    track.removeEventListener("mouseenter", onEnter);
    track.removeEventListener("mouseleave", onLeave);
  };
}

// Re-export gsap and ScrollTrigger for direct use
export { gsap, ScrollTrigger };

