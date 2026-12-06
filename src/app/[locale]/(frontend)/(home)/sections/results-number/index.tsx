"use client";

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import ResultsNumberBanner from './assets/banner.png';
import { ExpandableParagraph } from '@/app/[locale]/components/ui/expandable-paragraph';
import { gsap, animateCounter, animateTextReveal } from '@/lib/animations/gsap';

const ResultsNumber = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const growthCountRef = useRef<HTMLDivElement>(null);
  const turnaroundCountRef = useRef<HTMLDivElement>(null);
  const countriesCountRef = useRef<HTMLDivElement>(null);
  const projectsCountRef = useRef<HTMLDivElement>(null);

  // Unified 5-Layer GSAP choreography: Scroll-triggered heading reveal & metric counter animations
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      // Layer 2: Section heading & paragraph blur + slide reveal on scroll
      if (headingRef.current) {
        animateTextReveal(headingRef.current, { scrollTrigger: true });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, { scrollTrigger: true, delay: 0.12, y: 20, blur: 5 });
      }

      // Layer 5: Smooth 0 -> target metric count-up when scrolled into view
      if (!prefersReducedMotion) {
        if (growthCountRef.current) {
          animateCounter(growthCountRef.current, 250, { suffix: "%" });
        }
        if (turnaroundCountRef.current) {
          animateCounter(turnaroundCountRef.current, 2, { suffix: " Weeks" });
        }
        if (countriesCountRef.current) {
          animateCounter(countriesCountRef.current, 10, { suffix: "+" });
        }
        if (projectsCountRef.current) {
          animateCounter(projectsCountRef.current, 300, { suffix: "+" });
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className='relative overflow-hidden py-[60px] lg:py-[120px] bg-navy text-navy-foreground'>
        <span aria-hidden="true" className="block lg:hidden pointer-events-none absolute top-[77px] -left-[80px] w-[230px] h-[230px] rounded-full bg-[#86DDF1] opacity-40 blur-[200px]" />
        <div className="container relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-[30px] items-center">
                <div className="grid__item">
                    <div className="max-w-[560px] text-center lg:text-start">
                        <span className="text-yellow bg-white/10 text-[12px] lg:text-[14px] inline-flex leading-[1.7] uppercase py-[3px] px-[8px] lg:py-[5px] lg:px-[14px] font-semibold rounded-full mb-[10px]">Results That Speak</span>
                        <h2 ref={headingRef} className='font-dm-sans text-subtitle-2 sm:text-title-2 font-bold mb-[16px]'>Our Results in Number</h2>
                        <div ref={descRef}>
                            <ExpandableParagraph 
                                text="At Weezard, every project leaves a trail of measurable impact. Whether it’s the quantity of our happy clients, or the data of our impacts, each number tells a story of consistent delivery and real growth."
                                className="text-[14px] leading-[22px] lg:text-heading-2 lg:!leading-[1.5]"
                                variant="yellow"
                                align="center"
                            />
                        </div>

                        <div className="relative mt-[30px] inline-flex before:content-[''] before:w-full before:h-full before:absolute before:top-0 before:left-0 before:bg-[linear-gradient(180deg,rgba(48,92,216,0)0%,#305CD8_133.67%)] rounded-[12px] lg:rounded-[16px] overflow-hidden">
                            <Image src={ResultsNumberBanner} alt="Results Number Banner" className="w-full h-auto max-w-full object-cover" />
                        </div>
                    </div>
                </div>
                <div className="grid__item max-w-[590px]">
                    <div className="grid grid-cols-2 gap-[20px] lg:gap-[30px] z-[1] relative before:content-[''] before:w-[73px] before:h-[117px] before:absolute before:top-[199px] before:left-[-19px] before:bg-blue before:opacity-30 before:blur-[42px] before:z-[-1] before:rounded-full after:content-[''] after:w-[73px] after:h-[117px] after:absolute after:top-[199px] after:end-[-19px] after:bg-blue after:opacity-30 after:blur-[42px] after:z-[-1] after:rounded-full">
                        <div className="grid__item aspect-[280/250] bg-navy border-t border-solid border-blue rounded-[54px_13px_13px_13px] lg:rounded-[70px_16px_16px_16px] flex flex-col justify-center p-[30px_25px] lg:p-[50px_35px] gap-[10px] bg-[linear-gradient(316.44deg,_#407BFF_-90.34%,rgba(64,123,255,0)_67.37%)]">
                            <div ref={growthCountRef} className="text-[36px] leading-[45px] lg:text-[48px] lg:leading-[54px] font-bold text-yellow font-dm-sans">250%</div>
                            <div className="text-body-small lg:text-heading-2 font-medium">Avg Client Growth</div>
                        </div>
                        <div className="grid__item aspect-[280/250] bg-navy border-t border-solid border-blue rounded-[16px_54px_16px_16px] lg:rounded-[16px_70px_16px_16px] flex flex-col justify-center p-[30px_25px] lg:p-[50px_35px] gap-[10px] bg-[linear-gradient(32.66deg,_#407BFF_-73.56%,rgba(64,123,255,0)_52.81%)]">
                            <div ref={turnaroundCountRef} className="text-[36px] leading-[45px] lg:text-[48px] lg:leading-[54px] font-bold text-yellow font-dm-sans">2 Weeks</div>
                            <div className="text-body-small lg:text-heading-2 font-medium">Avg Turnaround</div>
                        </div>
                        <div className="grid__item aspect-[280/250] bg-navy border-b border-solid border-blue rounded-[16px_16px_16px_54px] lg:rounded-[16px_16px_16px_70px] flex flex-col justify-center p-[30px_25px] lg:p-[50px_35px] gap-[10px] bg-[linear-gradient(230.11deg,_#407BFF_-98.94%,rgba(64,123,255,0)_50%)]">
                            <div ref={countriesCountRef} className="text-[36px] leading-[45px] lg:text-[48px] lg:leading-[54px] font-bold text-yellow font-dm-sans">10+</div>
                            <div className="text-body-small lg:text-heading-2 font-medium">Countries Served</div>
                        </div>
                        <div className="grid__item aspect-[280/250] bg-navy border-b border-solid border-blue rounded-[16px_16px_54px_16px] lg:rounded-[16px_16px_70px_16px] flex flex-col justify-center p-[30px_25px] lg:p-[50px_35px] gap-[10px] bg-[linear-gradient(137.79deg,_#407BFF_-49.79%,rgba(64,123,255,0)_66.44%)]">
                            <div ref={projectsCountRef} className="text-[36px] leading-[45px] lg:text-[48px] lg:leading-[54px] font-bold text-yellow font-dm-sans">300+</div>
                            <div className="text-body-small lg:text-heading-2 font-medium">Projects Completed</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
  )
}

export default ResultsNumber




// /* Ellipse 107 */

// position: absolute;
// width: 73px;
// height: 117px;
// left: 539px;
// top: 209px;

// background: #265CF4;
// opacity: 0.3;
// filter: blur(42px);

// /* Inside auto layout */
// flex: none;
// order: 1;
// flex-grow: 0;
// z-index: 1;

