export interface ContactFormData {
  name: string;
  whatsappPhone: string;
  countryCode: string;
  notes: string;
  submittedAt?: string;
}

export interface ContactFormResponse {
  message: string;
  success: boolean;
  error?: string;
}