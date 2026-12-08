"use client"

import { useEffect, useRef } from "react"
import { GoArrowUpRight } from "react-icons/go"
import { Button } from "../../../../components/ui/button"
import Image from "next/image"
import Shape1 from "./assets/shape-1.svg"
import Shape2 from "./assets/shape-2.svg"
import Shape3 from "./assets/shape-3.svg"
import Shape4 from "./assets/shape-4.svg"
import { cn } from "@/lib/utils"
import { gsap, animateTextReveal, animateMagnetic, animateParallax } from "@/lib/animations/gsap"
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph"
import { useConsultationModal } from "@/app/[locale]/components/ui/ConsultationModal"

type CtaVisionProps = {
  title?: string
  description?: string
  variant?: "default" | "center" | "double"
  showBorder?: boolean
  primaryButton?: {
    label: string
    href?: string
  }
}

export default function CtaVision({
  title = "Let’s Bring Your Vision to Life",
  description = "Your business deserves the best, and Weezard is here to help you achieve it. Whether you need a brand-new website or need expert digital marketing strategies, we’ve got you covered through our all-in-one IT Services. Reach out today, and let’s start working together to make your goals a reality.",
  variant = "default",
  showBorder = true,
  primaryButton,
}: CtaVisionProps) {
  const isCentered = variant === "center"
  const { openConsultationModal } = useConsultationModal()
  const sectionRef = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLDivElement>(null)
  const ctaButtonRef = useRef<HTMLDivElement>(null)
  const shape1Ref = useRef<HTMLImageElement>(null)
  const shape2Ref = useRef<HTMLImageElement>(null)
  const shape3Ref = useRef<HTMLImageElement>(null)
  const shape4Ref = useRef<HTMLImageElement>(null)

  // Unified 5-Layer GSAP choreography: Scroll heading reveal, decorative shape parallax & magnetic CTA button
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

      // Layer 2: Heading & paragraph blur + slide reveal on scroll
      if (headingRef.current) {
        animateTextReveal(headingRef.current, { scrollTrigger: true })
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, { scrollTrigger: true, delay: 0.12, y: 20, blur: 5 })
      }

      // Layer 2: Circular CTA button pop-in entrance on scroll
      if (ctaButtonRef.current) {
        gsap.fromTo(
          ctaButtonRef.current,
          { opacity: 0, scale: 0.85, y: 16 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.7,
            delay: 0.2,
            ease: "back.out(1.6)",
            scrollTrigger: {
              trigger: ctaButtonRef.current,
              start: "top 92%",
              once: true,
            },
          }
        )
      }

      if (!prefersReducedMotion) {
        const trigger = sectionRef.current ?? undefined

        // Layer 3: Subtle scroll parallax + ambient float on decorative vector shapes
        const shapes = [
          { el: shape1Ref.current, yPercent: -14, floatY: -8, rot: 4, dur: 3.2 },
          { el: shape2Ref.current, yPercent: -20, floatY: 9, rot: -5, dur: 3.8 },
          { el: shape3Ref.current, yPercent: 12, floatY: -7, rot: 5, dur: 3.5 },
          { el: shape4Ref.current, yPercent: 18, floatY: 8, rot: -4, dur: 4.0 },
        ]
        shapes.forEach(({ el, yPercent, floatY, rot, dur }, idx) => {
          if (!el) return
          animateParallax(el, { yPercent, trigger })
          gsap.to(el, {
            y: floatY,
            rotation: rot,
            duration: dur,
            delay: idx * 0.3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        })

        // Layer 4: Magnetic pointer-follow pull on primary CTA button
        if (ctaButtonRef.current) {
          cleanups.push(animateMagnetic(ctaButtonRef.current, 0.25))
        }
      }
    }, sectionRef)

    return () => {
      cleanups.forEach((cleanup) => cleanup())
      ctx.revert()
    }
  }, [primaryButton])

  return (
    <section ref={sectionRef} className="py-[60px] lg:py-[120px]">
        <div className="container">
            
            <div ref={cardRef} className="bg-blue text-blue-foreground rounded-[16px] py-[60px] lg:py-[85px] px-[20px] lg:px-[70px] relative z-[1] overflow-hidden">
            {/* Decorative Elements */}
            <Image
                ref={shape1Ref}
                src={Shape1}
                alt="ICON"
                className="w-[40px] lg:w-[70px] absolute bottom-[190px] lg:bottom-[unset] lg:top-[40px] start-[40px] lg:start-[unset] end-[unset] lg:end-[30%] -z-[1]"
            />
            <Image
                ref={shape2Ref}
                src={Shape2}
                alt="ICON"
                className="w-[55px] absolute bottom-[180px] lg:bottom-[unset] top-[unset] lg:top-[20px] end-[20px] lg:end-[35px] -z-[1]"
            />
            <Image
                ref={shape3Ref}
                src={Shape3}
                alt="ICON"
                className="w-[40px] lg:w-[57px] absolute bottom-[25px] lg:bottom-[85px] start-[40px] lg:start-[unset] end-[unset] lg:end-[27%] -z-[1]"
            />
            <Image
                ref={shape4Ref}
                src={Shape4}
                alt="ICON"
                className="w-[40px] lg:w-[61px] absolute bottom-[45px] lg:bottom-[44px] end-[30px] lg:end-[80px] -z-[1]"
            />
            <span className="absolute max-w-[50vw] w-[500px] aspect-[1] bg-white blur-[60px] lg:blur-[140px] rounded-full -top-[20%] lg:-top-[40%] -end-[10%] lg:-end-[20%] z-[-1] inline-block opacity-50"></span>
            <span className="absolute max-w-[50vw] w-[500px] aspect-[1] bg-purple blur-[60px] lg:blur-[140px] rounded-full -bottom-[10%] lg:-bottom-[50%] -start-[20%] lg:-start-[20%] z-[-1] inline-block opacity-50"></span>

            {/* Content */}
            <div
                className={cn(
                "gap-6",
                isCentered
                    ? "flex flex-col items-center text-center"
                    : "flex flex-col lg:flex-row items-center justify-between"
                )}
            >
                {/* Text Section */}
                <div
                className={cn(
                    "pb-[24px] space-y-4 relative",
                    isCentered ? "text-center max-w-[800px]" : "text-left max-w-[740px]"
                )}
                >
                {showBorder && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-[linear-gradient(90deg,#EAD53F_0%,rgba(234,213,63,0.05)_100%)]"
                  />
                )}
                <h2 ref={headingRef} className="text-[32px] lg:text-title-2 font-bold leading-tight font-dm-sans">
                    {title}
                </h2>
                <div ref={descRef}>
                  <ExpandableParagraph
                    text={description}
                    lines={3}
                    variant="yellow"
                    align={isCentered ? "center" : "left"}
                    className="text-[14px] leading-[22px] lg:text-[24px] lg:leading-[32px] font-normal font-manrope lg:font-dm-sans"
                  />
                </div>
                </div>

                {/* Button Section */}
                {(primaryButton) && (
                <div className={cn(
                    "w-auto",
                    isCentered ? "flex flex-row justify-center gap-4 flex-wrap" : "flex flex-col gap-4"
                    )}>
                    {primaryButton && (
                    <div ref={ctaButtonRef} className="inline-flex">
                      <Button
                          variant="yellow"
                          onClick={openConsultationModal}
                          className="h-[auto] aspect-square text-[17.5px] leading-[23.45px] lg:text-heading-1 font-dm-sans text-navy font-bold w-[170px] lg:w-[232px] whitespace-normal flex flex-col gap-[5px] justify-center items-center text-center p-4 cursor-pointer bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTcwIiBoZWlnaHQ9IjE3MCIgdmlld0JveD0iMCAwIDE3MCAxNzAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxjaXJjbGUgY3g9Ijg1IiBjeT0iODUiIHI9Ijg1IiBmaWxsPSIjRUFENTNGIi8+CjxjaXJjbGUgY3g9Ijg0Ljk5OTUiIGN5PSI4NS4wMDE1IiByPSI3NS40NzQxIiBzdHJva2U9InVybCgjcGFpbnQwX2xpbmVhcl82NDY4MV8xNDQ5KSIgc3Ryb2tlLXdpZHRoPSIxLjA5OTE0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1kYXNoYXJyYXk9IjYuNTkgNi41OSIvPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDBfbGluZWFyXzY0NjgxXzE0NDkiIHgxPSIxNTMuODciIHkxPSIxNTMuODcyIiB4Mj0iLTE5LjExMDEiIHkyPSIzMy4xMzY4IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiNDN0IwRkUiIHN0b3Atb3BhY2l0eT0iMC4xMyIvPgo8c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMzMDVDRDgiIHN0b3Atb3BhY2l0eT0iMC40NiIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+Cjwvc3ZnPgo=')] bg-cover bg-center bg-no-repeat"
                      >
                          <span>{primaryButton.label}</span>
                          <GoArrowUpRight className="h-[30px] w-[30px] lg:!h-[40px] lg:!w-[40px]" />
                      </Button>
                    </div>
                    )}
                </div>
                )}
            </div>
            </div>
        </div>
    </section>
  )
}
