/**
 * ContactFormCard Subcomponent
 *
 * Right column card of the Contact Form section matching Figma node 65044:8302.
 * Provides accessible labeled inputs, preferred contact time selector,
 * client-side validation, and submission confirmation feedback.
 */

"use client";

import React, { useState } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { Button } from "@/app/[locale]/components/ui/button";
import { Input } from "@/app/[locale]/components/ui/input";
import { Textarea } from "@/app/[locale]/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ContactFormErrors, ContactFormValues } from "../types";

export interface ContactFormCardProps {
  cardRef: React.RefObject<HTMLDivElement | null>;
  submitBtnRef: React.RefObject<HTMLDivElement | null>;
}

const PREFERRED_TIME_OPTIONS = [
  "Weekdays after 4 PM",
  "Weekdays 9 AM – 12 PM",
  "Weekdays 12 PM – 4 PM",
  "Weekends / Flexible",
];

const INITIAL_VALUES: ContactFormValues = {
  fullName: "",
  email: "",
  phone: "",
  businessName: "",
  preferredTime: "",
  message: "",
};

/**
 * Interactive contact inquiry form card with validation and feedback state.
 */
export const ContactFormCard: React.FC<ContactFormCardProps> = ({
  cardRef,
  submitBtnRef,
}) => {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    field: keyof ContactFormValues,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};
    if (!values.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!values.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitted(true);
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitted(false);
  };

  const inputBaseClass =
    "h-[55px] rounded-[8px] bg-white/[0.06] lg:bg-white border border-[#5073A7] px-[15px] py-[14px] text-[14px] lg:text-[16px] leading-[22px] font-manrope text-white lg:text-[#111111] placeholder:text-white/50 lg:placeholder:text-[#111111]/70 focus-visible:ring-2 focus-visible:ring-yellow focus-visible:border-yellow";

  return (
    <div
      ref={cardRef}
      className="w-full max-w-[600px] mx-auto lg:ms-auto rounded-[8px] lg:rounded-[16px] border border-blue p-[16px] sm:p-[24px] lg:p-[30px] bg-[#092856] bg-[linear-gradient(180deg,rgba(48,92,216,0.28)_0%,rgba(48,92,216,0)_55%)] shadow-[0_20px_60px_rgba(37,75,148,0.13)]"
    >
      {submitted ? (
        <div className="min-h-[420px] flex flex-col items-center justify-center text-center space-y-5 py-10">
          <div className="w-[64px] h-[64px] rounded-full bg-yellow/15 text-yellow flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-2 max-w-[420px]">
            <h3 className="text-[26px] font-bold font-dm-sans text-white">
              Message Received!
            </h3>
            <p className="text-[16px] font-manrope text-white/80 leading-[1.6]">
              Thank you, <span className="text-yellow font-semibold">{values.fullName}</span>.
              Our team will review your inquiry and reply within 24 hours.
            </p>
          </div>
          <Button
            type="button"
            variant="yellow"
            onClick={handleReset}
            className="h-[52px] px-[28px] rounded-full font-dm-sans font-semibold text-[15px] text-navy"
          >
            Send Another Message
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-[36px]">
          <div className="space-y-[12px]">
            {/* Full Name */}
            <div className="space-y-[4px]">
              <label
                htmlFor="contact-full-name"
                className="block font-manrope font-medium text-[14px] lg:text-[16px] leading-[20px] lg:leading-[27px] text-white"
              >
                Full Name *
              </label>
              <Input
                id="contact-full-name"
                name="fullName"
                type="text"
                required
                value={values.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                placeholder="e.g., Jane Smith"
                className={cn(
                  inputBaseClass,
                  errors.fullName && "border-red-400 focus-visible:ring-red-400"
                )}
              />
              {errors.fullName && (
                <p className="text-[13px] font-manrope text-red-300">{errors.fullName}</p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-[4px]">
              <label
                htmlFor="contact-email"
                className="block font-manrope font-medium text-[14px] lg:text-[16px] leading-[20px] lg:leading-[27px] text-white"
              >
                Email Address *
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                required
                value={values.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="e.g., jane@yourbusiness.com"
                className={cn(
                  inputBaseClass,
                  errors.email && "border-red-400 focus-visible:ring-red-400"
                )}
              />
              {errors.email && (
                <p className="text-[13px] font-manrope text-red-300">{errors.email}</p>
              )}
            </div>

            {/* Phone Number */}
            <div className="space-y-[4px]">
              <label
                htmlFor="contact-phone"
                className="block font-manrope font-medium lg:font-semibold text-[14px] lg:text-[16px] leading-[20px] lg:leading-[27px] text-white"
              >
                Phone Number
              </label>
              <Input
                id="contact-phone"
                name="phone"
                type="tel"
                value={values.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="e.g., +8801XXXXXXXXX"
                className={inputBaseClass}
              />
            </div>

            {/* Business / Website Name */}
            <div className="space-y-[4px]">
              <label
                htmlFor="contact-business"
                className="block font-manrope font-medium lg:font-semibold text-[14px] lg:text-[16px] leading-[20px] lg:leading-[27px] text-white"
              >
                Business / Website Name
              </label>
              <Input
                id="contact-business"
                name="businessName"
                type="text"
                value={values.businessName}
                onChange={(e) => handleChange("businessName", e.target.value)}
                placeholder="e.g., www.mysite.com"
                className={inputBaseClass}
              />
            </div>

            {/* Preferred Contact Time */}
            <div className="space-y-[4px]">
              <label
                htmlFor="contact-preferred-time"
                className="block font-manrope font-medium lg:font-semibold text-[14px] lg:text-[16px] leading-[20px] lg:leading-[27px] text-white"
              >
                Preferred Contact Time
              </label>
              <div className="relative">
                <select
                  id="contact-preferred-time"
                  name="preferredTime"
                  value={values.preferredTime}
                  onChange={(e) => handleChange("preferredTime", e.target.value)}
                  className={cn(
                    inputBaseClass,
                    "w-full appearance-none pr-[42px] cursor-pointer",
                    !values.preferredTime && "text-white/50 lg:text-[#111111]/70"
                  )}
                >
                  <option value="" disabled className="bg-[#092856] text-white/70 lg:bg-white lg:text-[#111111]/70">
                    e.g., Weekdays after 4 PM
                  </option>
                  {PREFERRED_TIME_OPTIONS.map((option) => (
                    <option key={option} value={option} className="bg-[#092856] text-white lg:bg-white lg:text-[#111111]">
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[15px] top-1/2 -translate-y-1/2 w-[20px] h-[20px] text-white/80 lg:text-[#495162]"
                />
              </div>
            </div>

            {/* Message */}
            <div className="space-y-[4px]">
              <label
                htmlFor="contact-message"
                className="block font-manrope font-medium lg:font-semibold text-[14px] lg:text-[16px] leading-[20px] lg:leading-[27px] text-white"
              >
                Message
              </label>
              <Textarea
                id="contact-message"
                name="message"
                value={values.message}
                onChange={(e) => handleChange("message", e.target.value)}
                placeholder="Briefly describe what you’re looking for…"
                className="min-h-[160px] rounded-[8px] bg-white/[0.06] lg:bg-white border border-[#5073A7] px-[15px] py-[14px] text-[14px] lg:text-[16px] leading-[22px] font-manrope text-white lg:text-[#111111] placeholder:text-white/50 lg:placeholder:text-[#111111]/70 focus-visible:ring-2 focus-visible:ring-yellow focus-visible:border-yellow resize-y"
              />
            </div>
          </div>

          {/* Submit CTA Button */}
          <div ref={submitBtnRef}>
            <Button
              type="submit"
              variant="yellow"
              className="w-full h-[48px] lg:h-[60px] gap-[5px] px-[24px] py-[12px] lg:px-[27px] rounded-full bg-yellow hover:bg-yellow/90 text-navy font-dm-sans font-semibold text-[14px] lg:text-[16px] leading-[24px] lg:leading-[20px] shadow-[0_9px_45px_rgba(0,100,210,0.37)] transition-colors"
            >
              <span>Send Message</span>
              <GoArrowUpRight className="!w-[20px] !h-[20px] lg:!w-[22px] lg:!h-[22px]" />
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
