"use client";

import React, { useEffect, useRef, useState } from "react";
import { Link } from "@/lib/i18n/routing";
import { gsap, animateTextReveal, animateParallax } from "@/lib/animations/gsap";
import { submitPublicLead } from "@/lib/leads/submit-lead";

interface CtaFormProps {
  data?: {
    badge?: string;
    title: string;
    subtitle: string;
    ctaLabel?: string;
  };
}

const INITIAL_FORM_STATE = {
  name: "",
  email: "",
  website: "",
  goal: "SEO & Organic Traffic",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * DigitalMarketingCtaForm Component
 *
 * Interactive Lead Generation Audit Form:
 * - Controlled inputs for Full Name, Work Email, Website URL, and Growth Focus
 * - Instant client-side validation & submission confirmation state
 * - GSAP `animateTextReveal` on header & `animateParallax` on background glows
 */
export const DigitalMarketingCtaForm: React.FC<CtaFormProps> = ({ data }) => {
  const title = data?.title || "Get Your Free Marketing Audit & Proposal";
  const subtitle =
    data?.subtitle ||
    "Tell us about your business goals and current marketing channels. We'll map out quick wins and a tailored growth roadmap within 24 hours.";
  const badge = data?.badge || "Start Your Growth";
  const ctaLabel = data?.ctaLabel || "Request Free Audit";

  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const leftGlowRef = useRef<HTMLDivElement>(null);
  const rightGlowRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (leftGlowRef.current && sectionRef.current) {
        animateParallax(leftGlowRef.current, {
          yPercent: -12,
          trigger: sectionRef.current,
        });
      }
      if (rightGlowRef.current && sectionRef.current) {
        animateParallax(rightGlowRef.current, {
          yPercent: 12,
          trigger: sectionRef.current,
        });
      }
      if (badgeRef.current) {
        animateTextReveal(badgeRef.current, { duration: 0.65, y: 18, blur: 4, scrollTrigger: true });
      }
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, delay: 0.08, y: 28, blur: 6, scrollTrigger: true });
      }
      if (subtitleRef.current) {
        animateTextReveal(subtitleRef.current, { duration: 0.8, delay: 0.16, y: 22, blur: 4, scrollTrigger: true });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = formState.name.trim();
    const trimmedEmail = formState.email.trim();
    const trimmedWebsite = formState.website.trim();

    if (!trimmedName) {
      setSubmitError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setSubmitError("Please enter a valid work email address.");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    const synthesizedMessage = trimmedWebsite
      ? `Digital Marketing Audit Request — Primary Growth Goal: ${formState.goal}; Website: ${trimmedWebsite}`
      : `Digital Marketing Audit Request — Primary Growth Goal: ${formState.goal}`;

    try {
      const result = await submitPublicLead({
        source: "CONTACT_FORM",
        name: trimmedName,
        email: trimmedEmail,
        company: trimmedWebsite || null,
        serviceInterest: formState.goal,
        message: synthesizedMessage,
        ...(honeypot ? { honeypot } : {}),
      });

      if (!result.ok) {
        const fieldDetails = result.fieldErrors
          ? Object.values(result.fieldErrors)
              .map((msg) => msg.trim())
              .filter(Boolean)
              .join(" ")
          : "";
        const combinedError =
          fieldDetails && !result.error.includes(fieldDetails)
            ? `${result.error} (${fieldDetails})`
            : result.error;
        setSubmitError(combinedError);
        return;
      }

      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="py-16 sm:py-20 lg:py-24 bg-[#F5F8FF] relative overflow-hidden"
    >
      {/* Ambient Background Glows */}
      <div
        ref={leftGlowRef}
        className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#305CD8]/10 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        ref={rightGlowRef}
        className="absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#903DD1]/10 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px]">
        {/* Section Header */}
        <div className="text-center max-w-[850px] mx-auto mb-12 md:mb-14">
          <span
            ref={badgeRef}
            className="inline-block px-4 py-1.5 rounded-full bg-[#305CD8]/10 text-[#305CD8] font-dm-sans font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3"
          >
            {badge}
          </span>
          <h2
            ref={titleRef}
            className="text-[#092856] font-dm-sans font-bold text-3xl sm:text-4xl lg:text-[45px] leading-tight lg:leading-[54px] tracking-[-0.02em] mb-4"
          >
            {title}
          </h2>
          <p
            ref={subtitleRef}
            className="text-[#495162] font-manrope text-base sm:text-lg leading-[27px] max-w-[760px] mx-auto"
          >
            {subtitle}
          </p>
        </div>

        {/* Form Container */}
        <div className="max-w-[720px] mx-auto bg-white rounded-3xl p-7 sm:p-12 border border-solid border-[#D9E2F2] shadow-[0_20px_60px_rgba(37,75,148,0.08)]">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#305CD8]/10 text-[#305CD8] flex items-center justify-center">
                <svg
                  className="w-7 h-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="font-dm-sans font-bold text-2xl text-[#092856]">
                Audit Request Received!
              </h3>
              <p className="font-manrope text-[#495162] max-w-md mx-auto">
                Thanks, <span className="font-semibold text-[#092856]">{formState.name}</span>.
                Our marketing strategist will send your custom audit to{" "}
                <span className="font-semibold text-[#092856]">{formState.email}</span> within 24 hours.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setSubmitError(null);
                    setHoneypot("");
                    setFormState(INITIAL_FORM_STATE);
                  }}
                  className="px-6 py-2.5 rounded-full border border-[#D9E2F2] text-[#092856] font-dm-sans font-semibold text-sm hover:bg-[#F5F8FF] transition-colors cursor-pointer"
                >
                  Submit Another Request
                </button>
                <Link
                  href="/contact-us"
                  className="px-6 py-2.5 rounded-full bg-[#305CD8] text-white font-dm-sans font-semibold text-sm hover:bg-[#254DBF] transition-colors"
                >
                  Book a Live Call
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Autofill-safe honeypot field */}
              <input
                type="text"
                name="honeypot"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                autoComplete="off"
                tabIndex={-1}
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="dm-audit-name"
                    className="block text-xs font-dm-sans font-semibold uppercase tracking-wider text-[#092856] mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    id="dm-audit-name"
                    type="text"
                    required
                    maxLength={120}
                    value={formState.name}
                    onChange={(e) => {
                      setFormState((prev) => ({ ...prev, name: e.target.value }));
                      if (submitError) setSubmitError(null);
                    }}
                    placeholder="John Doe"
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#305CD8] text-sm font-manrope text-[#092856]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dm-audit-email"
                    className="block text-xs font-dm-sans font-semibold uppercase tracking-wider text-[#092856] mb-2"
                  >
                    Work Email
                  </label>
                  <input
                    id="dm-audit-email"
                    type="email"
                    required
                    maxLength={160}
                    value={formState.email}
                    onChange={(e) => {
                      setFormState((prev) => ({ ...prev, email: e.target.value }));
                      if (submitError) setSubmitError(null);
                    }}
                    placeholder="john@company.com"
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#305CD8] text-sm font-manrope text-[#092856]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="dm-audit-website"
                    className="block text-xs font-dm-sans font-semibold uppercase tracking-wider text-[#092856] mb-2"
                  >
                    Website URL
                  </label>
                  <input
                    id="dm-audit-website"
                    type="text"
                    maxLength={120}
                    value={formState.website}
                    onChange={(e) => {
                      setFormState((prev) => ({ ...prev, website: e.target.value }));
                      if (submitError) setSubmitError(null);
                    }}
                    placeholder="https://yourwebsite.com"
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#305CD8] text-sm font-manrope text-[#092856]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dm-audit-goal"
                    className="block text-xs font-dm-sans font-semibold uppercase tracking-wider text-[#092856] mb-2"
                  >
                    Primary Growth Goal
                  </label>
                  <select
                    id="dm-audit-goal"
                    value={formState.goal}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, goal: e.target.value }))
                    }
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#305CD8] text-sm font-manrope text-[#092856] bg-white"
                  >
                    <option value="SEO & Organic Traffic">SEO &amp; Organic Traffic</option>
                    <option value="Google & Meta Paid Ads">Google &amp; Meta Paid Ads</option>
                    <option value="Social Media & Content">Social Media &amp; Content</option>
                    <option value="Full-Funnel Growth Package">Full-Funnel Growth Package</option>
                  </select>
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-manrope text-red-700"
                >
                  {submitError}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-[54px] rounded-full bg-[#305CD8] hover:bg-[#254DBF] disabled:opacity-60 disabled:cursor-not-allowed text-white font-dm-sans font-bold text-base flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <span>{isSubmitting ? "Sending..." : ctaLabel}</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
                    />
                  </svg>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default DigitalMarketingCtaForm;
