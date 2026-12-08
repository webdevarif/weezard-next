"use client";

/**
 * SidebarContactForm Component
 * 
 * Renders the secondary lead-capture contact widget on the single blog post sidebar:
 * - "Contact us" heading
 * - Input fields: Name, Email address, Message
 * - Purple CTA button: "Get a Free Quate ->"
 */

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { submitPublicLead } from "@/lib/leads/submit-lead";

const INITIAL_FORM_DATA = {
  name: "",
  email: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SidebarContactForm() {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName) {
      setSubmitError("Please enter your name.");
      return;
    }
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setSubmitError("Please enter a valid email address.");
      return;
    }
    if (!trimmedMessage) {
      setSubmitError("Please enter a message.");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = await submitPublicLead({
        source: "BLOG_SIDEBAR",
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
        ...(honeypot ? { honeypot } : {}),
      });

      if (!isMountedRef.current) {
        return;
      }

      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }

      setSubmitted(true);
      setHoneypot("");
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = setTimeout(() => {
        resetTimerRef.current = null;
        if (!isMountedRef.current) return;
        setSubmitted(false);
        setFormData(INITIAL_FORM_DATA);
      }, 3000);
    } finally {
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="w-full bg-[#F4F4F4] rounded-[12px] p-[20px] lg:p-[30px_20px]">
      {/* Title */}
      <h3 className="text-[24px] leading-[32px] font-normal text-navy font-dm-sans mb-5">
        Contact us
      </h3>

      {submitted ? (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-[12px] text-emerald-800 text-[14px] text-center font-manrope">
          Thank you! We will get in touch with you shortly.
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col space-y-4">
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

          <div>
            <input
              type="text"
              name="name"
              required
              maxLength={120}
              placeholder="Name"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (submitError) setSubmitError(null);
              }}
              className="w-full bg-white border-0 rounded-[10px] px-4 py-3 text-[16px] text-navy placeholder-[#495162] font-manrope focus:outline-none focus:ring-1 focus:ring-[#305CD8] transition-colors"
            />
          </div>

          <div>
            <input
              type="email"
              name="email"
              required
              maxLength={160}
              placeholder="Email address"
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value });
                if (submitError) setSubmitError(null);
              }}
              className="w-full bg-white border-0 rounded-[10px] px-4 py-3 text-[16px] text-navy placeholder-[#495162] font-manrope focus:outline-none focus:ring-1 focus:ring-[#305CD8] transition-colors"
            />
          </div>

          <div>
            <textarea
              name="message"
              rows={4}
              required
              maxLength={4000}
              placeholder="Message"
              value={formData.message}
              onChange={(e) => {
                setFormData({ ...formData, message: e.target.value });
                if (submitError) setSubmitError(null);
              }}
              className="w-full bg-[#FAFCFF] border border-[#E2E8F0] rounded-[10px] px-4 py-3 text-[14px] text-navy placeholder-[#94A3B8] focus:outline-none focus:border-[#305CD8] focus:bg-white focus:ring-1 focus:ring-[#305CD8] transition-colors resize-none"
            />
          </div>

          {submitError && (
            <div
              role="alert"
              className="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-[13px] font-manrope text-red-700"
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[57px] bg-[#222FF3] hover:bg-[#1924d6] disabled:opacity-60 disabled:cursor-not-allowed text-white font-manrope font-medium text-[16px] py-3.5 px-6 rounded-[10px] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>{isSubmitting ? "Sending..." : "Get a Free Quote"}</span>
            <ArrowUpRight className="w-5 h-5" />
          </button>
        </form>
      )}
    </div>
  );
}

