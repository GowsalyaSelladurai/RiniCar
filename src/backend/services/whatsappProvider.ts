import crypto from 'node:crypto';

export interface WhatsAppSendMessageInput {
  to: string;
  templateName: string;
  params: Record<string, string>;
}

export interface WhatsAppSendResult {
  success: boolean;
  providerMessageId?: string;
  error?: string;
}

export interface WhatsAppProvider {
  sendMessage(input: WhatsAppSendMessageInput): Promise<WhatsAppSendResult>;
}

export function buildStaffSetupWhatsAppMessage(params: {
  fullName: string;
  email: string;
  whatsappNumber: string;
  setupUrl: string;
}): string {
  return [
    `Hello ${params.fullName},`,
    '',
    'Your admin staff account has been created successfully.',
    '',
    'Account Details:',
    `Name: ${params.fullName}`,
    `Email: ${params.email}`,
    `WhatsApp Number: ${params.whatsappNumber}`,
    '',
    'Activate your account and create your password using the link below:',
    '',
    params.setupUrl,
    '',
    'Please complete your password setup to access the admin portal.',
    '',
    'Thank you.',
  ].join('\n');
}

/**
 * Development / stubbed WhatsApp provider that logs outbound template messages
 * to the server console.
 *
 * A real provider (Meta Cloud API, Twilio, or Gupshup) can be swapped in later
 * by implementing the `WhatsAppProvider` interface and exporting it as `whatsappProvider`.
 */
export class ConsoleWhatsAppProvider implements WhatsAppProvider {
  async sendMessage(input: WhatsAppSendMessageInput): Promise<WhatsAppSendResult> {
    const providerMessageId = `console-${crypto.randomUUID()}`;
    if (input.params.message) {
      console.log(
        `[ConsoleWhatsAppProvider] Outbound WhatsApp message (ID: ${providerMessageId}, To: ${input.to}, Template: ${input.templateName}):\n${input.params.message}`
      );
    } else {
      console.log('[ConsoleWhatsAppProvider] Outbound WhatsApp message:', {
        providerMessageId,
        to: input.to,
        templateName: input.templateName,
        params: input.params,
      });
    }
    return {
      success: true,
      providerMessageId,
    };
  }
}

export const whatsappProvider: WhatsAppProvider = new ConsoleWhatsAppProvider();
