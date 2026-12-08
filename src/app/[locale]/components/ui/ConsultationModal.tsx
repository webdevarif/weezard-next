"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "./dialog";
import { GoArrowUpRight } from "react-icons/go";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { submitPublicLead } from "@/lib/leads/submit-lead";

const CONTACT_TIME_LABELS: Record<string, string> = {
  morning: "Weekdays Morning (9 AM – 12 PM)",
  afternoon: "Weekdays Afternoon (12 PM – 4 PM)",
  evening: "Weekdays Evening (After 4 PM)",
  weekend: "Weekend Flexible",
};

const INITIAL_FORM_DATA = {
  fullName: "",
  email: "",
  contactTime: "",
  message: "",
};

type ConsultationFormErrors = Partial<
  Record<"fullName" | "email" | "message", string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ConsultationModalContextValue {
  isOpen: boolean;
  openConsultationModal: () => void;
  closeConsultationModal: () => void;
}

const ConsultationModalContext = createContext<ConsultationModalContextValue>({
  isOpen: false,
  openConsultationModal: () => {},
  closeConsultationModal: () => {},
});

export function useConsultationModal() {
  return useContext(ConsultationModalContext);
}

/**
 * ConsultationModalProvider
 *
 * Provides global modal state and renders the Figma-faithful
 * "Book Your Free Consultation" popup (Figma 68237:28649).
 */
export function ConsultationModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<ConsultationFormErrors>({});
  const [honeypot, setHoneypot] = useState("");
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const requestGenRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const resetFormState = () => {
    requestGenRef.current += 1;
    setFormData(INITIAL_FORM_DATA);
    setHoneypot("");
    setErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
    setSubmitted(false);
  };

  const openConsultationModal = () => {
    resetFormState();
    setIsOpen(true);
  };

  const closeConsultationModal = () => {
    requestGenRef.current += 1;
    setIsSubmitting(false);
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      resetFormState();
    } else {
      requestGenRef.current += 1;
      setIsSubmitting(false);
      setErrors({});
      setSubmitError(null);
    }
    setIsOpen(open);
  };

  const validate = (): ConsultationFormErrors => {
    const nextErrors: ConsultationFormErrors = {};
    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!formData.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_PATTERN.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!formData.message.trim()) {
      nextErrors.message = "Please enter a message.";
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const gen = ++requestGenRef.current;
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const preferredContactTime = formData.contactTime
        ? CONTACT_TIME_LABELS[formData.contactTime] ?? formData.contactTime.trim()
        : null;

      const result = await submitPublicLead({
        source: "CONSULTATION_MODAL",
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        preferredContactTime,
        message: formData.message.trim(),
        ...(honeypot ? { honeypot } : {}),
      });

      if (!isMountedRef.current || requestGenRef.current !== gen) {
        return;
      }

      if (result.ok) {
        setFormData(INITIAL_FORM_DATA);
        setHoneypot("");
        setErrors({});
        setSubmitError(null);
        setSubmitted(true);
        return;
      }

      setSubmitError(result.error);
      if (result.fieldErrors) {
        const mappedErrors: ConsultationFormErrors = {};
        if (result.fieldErrors.name) mappedErrors.fullName = result.fieldErrors.name;
        if (result.fieldErrors.email) mappedErrors.email = result.fieldErrors.email;
        if (result.fieldErrors.message) mappedErrors.message = result.fieldErrors.message;
        if (Object.keys(mappedErrors).length > 0) {
          setErrors(mappedErrors);
        }
      }
    } finally {
      if (isMountedRef.current && requestGenRef.current === gen) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <ConsultationModalContext.Provider
      value={{ isOpen, openConsultationModal, closeConsultationModal }}
    >
      {children}

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent
          aria-describedby={undefined}
          className="w-[calc(100%-32px)] max-w-[840px] p-[1px] border-0 rounded-[16px] bg-[linear-gradient(135deg,#305CD8_0%,#903DD1_100%)] shadow-[0px_20px_60px_rgba(37,75,148,0.13)] overflow-hidden [&>button]:right-[20px] [&>button]:top-[20px] sm:[&>button]:right-[28px] sm:[&>button]:top-[28px] [&>button]:text-[#686868] [&>button>svg]:w-[20px] [&>button>svg]:h-[20px]"
        >
          <div className="relative w-full rounded-[15px] bg-white px-[24px] py-[40px] sm:px-[60px] sm:py-[65px] lg:px-[88px] lg:py-[85px] overflow-hidden">
            {/* Ambient gradient & blurred glows matching Figma 68237:28651..28658 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(215deg,rgba(255,255,255,0)_45%,rgba(48,92,216,0.14)_100%)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[140px] -left-[100px] w-[360px] h-[360px] rounded-full bg-[#C7B0FE]/30 blur-[90px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[140px] -right-[80px] w-[340px] h-[340px] rounded-full bg-[#86DDF1]/30 blur-[90px]"
            />

            <div className="relative z-10">
              <DialogTitle className="font-dm-sans font-bold text-[28px] leading-[36px] sm:text-[38px] sm:leading-[46px] lg:text-[45px] lg:leading-[54px] text-[#092856] tracking-[-0.02em] mb-[24px] sm:mb-[35px]">
                Book Your Free Consultation
              </DialogTitle>

              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2 className="w-14 h-14 text-[#305CD8] mx-auto" />
                  <h4 className="font-dm-sans font-bold text-[24px] text-[#092856]">
                    Thank You! Request Received
                  </h4>
                  <p className="font-manrope text-[16px] text-[#495162] max-w-[460px] mx-auto">
                    Our team will review your message and reach out at your
                    preferred time.
                  </p>
                  <button
                    type="button"
                    onClick={closeConsultationModal}
                    className="mt-4 inline-flex items-center justify-center rounded-full bg-[#EAD53F] text-[#092856] font-dm-sans font-semibold text-[16px] h-[52px] px-8 hover:bg-[#EAD53F]/90 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-[12px]">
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

                  <div className="space-y-[4px]">
                    <label
                      htmlFor="consult-full-name"
                      className="block font-manrope font-medium text-[16px] leading-[27px] text-[#092856]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="consult-full-name"
                      type="text"
                      required
                      maxLength={120}
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({ ...formData, fullName: e.target.value });
                        if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                        if (submitError) setSubmitError(null);
                      }}
                      placeholder="e.g., Jane Smith"
                      className="w-full h-[55px] px-[15px] rounded-[8px] bg-white border border-[#5073A7] font-manrope text-[16px] text-[#092856] placeholder:text-[#111111]/60 focus:outline-none focus:ring-2 focus:ring-[#305CD8]"
                    />
                    {errors.fullName && (
                      <p className="text-[13px] font-manrope text-red-600">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="space-y-[4px]">
                    <label
                      htmlFor="consult-email"
                      className="block font-manrope font-medium text-[16px] leading-[27px] text-[#092856]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="consult-email"
                      type="email"
                      required
                      maxLength={160}
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                        if (submitError) setSubmitError(null);
                      }}
                      placeholder="e.g., jane@yourbusiness.com"
                      className="w-full h-[55px] px-[15px] rounded-[8px] bg-white border border-[#5073A7] font-manrope text-[16px] text-[#092856] placeholder:text-[#111111]/60 focus:outline-none focus:ring-2 focus:ring-[#305CD8]"
                    />
                    {errors.email && (
                      <p className="text-[13px] font-manrope text-red-600">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-[4px]">
                    <label
                      htmlFor="consult-time"
                      className="block font-manrope font-semibold text-[16px] leading-[27px] text-[#092856]"
                    >
                      Preferred Contact Time
                    </label>
                    <div className="relative">
                      <select
                        id="consult-time"
                        value={formData.contactTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contactTime: e.target.value,
                          })
                        }
                        className="w-full h-[55px] px-[15px] pr-[44px] rounded-[8px] bg-white border border-[#5073A7] font-manrope text-[16px] text-[#092856] appearance-none focus:outline-none focus:ring-2 focus:ring-[#305CD8]"
                      >
                        <option value="">e.g., Weekdays after 4 PM</option>
                        <option value="morning">
                          Weekdays Morning (9 AM – 12 PM)
                        </option>
                        <option value="afternoon">
                          Weekdays Afternoon (12 PM – 4 PM)
                        </option>
                        <option value="evening">
                          Weekdays Evening (After 4 PM)
                        </option>
                        <option value="weekend">Weekend Flexible</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-[15px] top-1/2 -translate-y-1/2 w-[24px] h-[24px] text-[#092856]/80" />
                    </div>
                  </div>

                  <div className="space-y-[4px]">
                    <label
                      htmlFor="consult-message"
                      className="block font-manrope font-semibold text-[16px] leading-[27px] text-[#092856]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="consult-message"
                      rows={4}
                      required
                      maxLength={4000}
                      value={formData.message}
                      onChange={(e) => {
                        setFormData({ ...formData, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: undefined });
                        if (submitError) setSubmitError(null);
                      }}
                      placeholder="Briefly describe what you’re looking for…"
                      className="w-full h-[140px] sm:h-[160px] p-[15px] rounded-[8px] bg-white border border-[#5073A7] font-manrope text-[16px] text-[#092856] placeholder:text-[#111111]/60 resize-none focus:outline-none focus:ring-2 focus:ring-[#305CD8]"
                    />
                    {errors.message && (
                      <p className="text-[13px] font-manrope text-red-600">{errors.message}</p>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-[8px] border border-red-300 bg-red-50 px-4 py-3 text-[14px] font-manrope text-red-700"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="pt-[23px]">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-[56px] sm:h-[60px] rounded-full bg-[#EAD53F] hover:bg-[#EAD53F]/90 disabled:opacity-60 disabled:cursor-not-allowed text-[#092856] font-dm-sans font-semibold text-[16px] leading-[20px] inline-flex items-center justify-center gap-[5px] transition-all cursor-pointer shadow-sm"
                    >
                      <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                      <GoArrowUpRight className="w-[22px] h-[22px]" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </ConsultationModalContext.Provider>
  );
}
