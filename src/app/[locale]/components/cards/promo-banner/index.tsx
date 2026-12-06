"use client"

import { useEffect, useRef } from "react"
import { GoArrowUpRight } from "react-icons/go"
import { Button } from "../../ui/button"
import Image from "next/image"
import IconShape from "./assets/star-icon.svg"
import { cn } from "@/lib/utils"
import {
  gsap,
  animateTextReveal,
  animateParallax,
  animateMagnetic,
} from "@/lib/animations/gsap"

type PromoBannerProps = {
  title?: string
  description?: string
  variant?: "default" | "center" | "double"
  showBorder?: boolean
  glowVariant?: "purple" | "yellow"
  showIcon?: boolean
  primaryButton?: {
    label: string
    href?: string
  }
  secondaryButton?: {
    label: string
    href?: string
  }
}

export default function PromoBanner({
  title = "Let’s Build Something Great Together",
  description = "Whether you need a website, marketing help, or a full digital upgrade—we’re ready when you are.",
  variant = "default",
  showBorder = true,
  glowVariant = "purple",
  showIcon = true,
  primaryButton,
  secondaryButton,
}: PromoBannerProps) {
  const isCentered = variant === "center"
  const cardRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLImageElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const primaryBtnRef = useRef<HTMLDivElement>(null)
  const secondaryBtnRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cleanups: Array<() => void> = []
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const ctx = gsap.context(() => {
      // Layer 2: Banner card entrance reveal on scroll
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 32, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardRef.current,
              start: "top 90%",
              once: true,
            },
          }
        )
      }

      // Layer 2: Heading & description blur + slide reveal on scroll
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          scrollTrigger: true,
          y: 26,
          blur: 6,
        })
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, {
          scrollTrigger: true,
          delay: 0.12,
          y: 20,
          blur: 5,
        })
      }

      // Layer 2: CTA button stack entrance reveal on scroll
      if (actionsRef.current) {
        gsap.fromTo(
          actionsRef.current,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: 0.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: actionsRef.current,
              start: "top 92%",
              once: true,
            },
          }
        )
      }

      if (!prefersReducedMotion) {
        // Layer 3: Scroll parallax + continuous 360° rotation on decorative star shape (matching Hero CoolShape)
        if (iconRef.current && cardRef.current) {
          animateParallax(iconRef.current, {
            yPercent: -14,
            trigger: cardRef.current,
          })
          gsap.to(iconRef.current, {
            rotation: "+=360",
            duration: 20,
            repeat: -1,
            ease: "none",
          })
        }

        // Layer 4: Magnetic pointer-follow pull on CTA buttons
        if (primaryBtnRef.current) {
          cleanups.push(animateMagnetic(primaryBtnRef.current, 0.22))
        }
        if (secondaryBtnRef.current) {
          cleanups.push(animateMagnetic(secondaryBtnRef.current, 0.22))
        }
      }
    }, cardRef)

    return () => {
      cleanups.forEach((fn) => fn())
      ctx.revert()
    }
  }, [primaryButton, secondaryButton])

  return (
    <div
      ref={cardRef}
      className="bg-blue text-blue-foreground rounded-[12px] sm:rounded-[16px] pt-[60px] pb-[58px] px-[20px] sm:py-[80px] sm:px-[32px] lg:py-[142px] lg:px-[110px] relative z-[1] overflow-hidden"
    >
      {/* Decorative Elements matching Figma 64998:9596, 65161:6665 & mobile 65229:8184 */}
      <Image
        ref={iconRef}
        src={IconShape}
        alt="ICON"
        className={cn(
          "w-[82px] h-[82px] lg:w-[146px] lg:h-[146px] absolute top-[17px] lg:top-[85px] start-[18px] lg:start-[54px] z-0 rotate-180 lg:rotate-0 opacity-30 select-none pointer-events-none",
          !showIcon && "lg:hidden"
        )}
      />
      {/* Top-right white glow (Ellipse 6638: 620x620, opacity 0.5) */}
      <span
        className={cn(
          "pointer-events-none absolute -top-[224px] -end-[160px] lg:-end-[150px] -z-10 inline-block rounded-full bg-white opacity-50 blur-[140px] select-none",
          glowVariant === "yellow"
            ? "h-[620px] w-[620px] lg:-top-[280px] lg:-end-[120px]"
            : "h-[506px] w-[506px]"
        )}
      />
      {/* Bottom-left ambient glow (Purple #903DD1 on mobile & default; Yellow #EAD53F on desktop Pricing CTA 65161:6670) */}
      <span
        className={cn(
          "pointer-events-none absolute -bottom-[260px] -start-[260px] lg:-bottom-[300px] lg:-start-[260px] -z-10 inline-block h-[620px] w-[620px] rounded-full blur-[140px] select-none",
          glowVariant === "yellow"
            ? "bg-[#903DD1] opacity-90 lg:bg-[#EAD53F] lg:opacity-85 lg:-bottom-[280px] lg:-start-[200px]"
            : "bg-[#903DD1] opacity-90"
        )}
      />

      {/* Content */}
      <div
        className={cn(
          "relative z-10 gap-6",
          isCentered
            ? "flex flex-col items-center text-center"
            : "flex flex-col lg:flex-row items-center justify-between"
        )}
      >
        {/* Text Section */}
        <div
          className={cn(
            "space-y-2.5 sm:space-y-4",
            isCentered
              ? "text-center max-w-[340px] sm:max-w-[580px] lg:max-w-[800px]"
              : "text-center lg:text-left max-w-[350px] sm:max-w-[560px]",
            showBorder && "lg:pb-[24px] lg:border-b-[3px] lg:border-solid lg:border-yellow"
          )}
        >
          <h2
            ref={titleRef}
            className="text-[32px] sm:text-[36px] lg:text-title-2 font-bold leading-[45px] lg:leading-tight font-dm-sans text-white"
          >
            {title}
          </h2>
          <p
            ref={descRef}
            className="font-manrope text-[14px] leading-[22px] sm:text-[17px] sm:leading-relaxed lg:text-heading-2 font-normal text-white/90"
          >
            {description}
          </p>
        </div>

        {/* Button Section */}
        {(primaryButton || secondaryButton) && (
          <div
            ref={actionsRef}
            className={cn(
              "w-full",
              isCentered
                ? "flex flex-col sm:flex-row justify-center items-center gap-[20px] sm:gap-[21px] mx-auto mt-1 sm:mt-0"
                : "flex flex-col gap-[20px] sm:gap-[21px] md:w-auto"
            )}
          >
            {primaryButton && (
              <div ref={primaryBtnRef} className="w-full sm:w-auto">
                <Button
                  variant="yellow"
                  className="h-[48px] sm:h-[54px] lg:h-[60px] text-[14px] leading-[24px] tracking-[-0.01em] sm:tracking-normal sm:text-[16px] font-dm-sans text-navy font-medium sm:font-semibold w-full sm:w-auto sm:min-w-[240px] lg:min-w-[270px] rounded-full shadow-none hover:bg-yellow/90 transition-colors"
                  asChild
                >
                  <a href={primaryButton.href || "#"}>
                    <span>{primaryButton.label}</span>
                    <GoArrowUpRight className="!h-[18px] !w-[18px] sm:!h-[20px] sm:!w-[20px]" />
                  </a>
                </Button>
              </div>
            )}
            {secondaryButton && (
              <div ref={secondaryBtnRef} className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="border border-solid border-white h-[48px] sm:h-[54px] lg:h-[60px] text-[14px] leading-[24px] tracking-[-0.01em] sm:tracking-normal sm:text-[16px] font-dm-sans bg-transparent text-white font-medium sm:font-semibold w-full sm:w-auto sm:min-w-[240px] lg:min-w-[270px] rounded-full hover:bg-white/10 hover:text-white transition-colors"
                  asChild
                >
                  <a href={secondaryButton.href || "#"}>
                    <span>{secondaryButton.label}</span>
                    <GoArrowUpRight className="!h-[18px] !w-[18px] sm:!h-[20px] sm:!w-[20px]" />
                  </a>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
