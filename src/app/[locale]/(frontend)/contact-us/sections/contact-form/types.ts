/**
 * Type definitions for the Contact Us dark navy form section.
 */

export interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  preferredTime: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;
