import crypto from 'node:crypto';
import {
  WhatsAppDeliveryStatus,
  WhatsAppMessageDirection,
  WhatsAppMessageType,
} from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import { normalizeIndianMobile } from '@shared/utils/formatters';

export interface WhatsAppSendMessageInput {
  to: string;
  templateName: string;
  params: Record<string, string>;
}

export interface WhatsAppTextMessageInput {
  to: string;
  body: string;
  previewUrl?: boolean;
}

export type WhatsAppMediaType = 'image' | 'document' | 'video' | 'audio';

export interface WhatsAppMediaMessageInput {
  to: string;
  type: WhatsAppMediaType;
  link?: string;
  mediaId?: string;
  caption?: string;
  filename?: string;
}

export interface WhatsAppSendResult {
  success: boolean;
  providerMessageId?: string;
  error?: string;
  errorCode?: string;
}

export interface WhatsAppProvider {
  sendMessage(input: WhatsAppSendMessageInput): Promise<WhatsAppSendResult>;
  sendTextMessage(input: WhatsAppTextMessageInput): Promise<WhatsAppSendResult>;
  sendMediaMessage(input: WhatsAppMediaMessageInput): Promise<WhatsAppSendResult>;
}

export interface MetaWhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  businessAccountId?: string;
  apiVersion: string;
}

const META_REQUEST_TIMEOUT_MS = 10_000;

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
 * Formats a phone number into Meta Cloud API E.164 digit format (without `+`).
 * - Strips leading `00` international prefix if present.
 * - 11-digit `0`-prefixed Indian numbers (e.g. `09876543210`) -> `919876543210`.
 * - 10-digit Indian numbers -> `91<10-digits>`.
 * - 11..15-digit international numbers are preserved as digits.
 * - Returns null if invalid.
 */
export function formatWhatsAppRecipient(rawPhone: string): string | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) return null;

  let digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('00') && digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (digits.length === 10) {
    const indian = normalizeIndianMobile(digits);
    return indian.length === 10 ? `91${indian}` : null;
  }

  if (digits.length >= 11 && digits.length <= 15) {
    return digits;
  }

  return null;
}

export function getMetaWhatsAppConfig(): MetaWhatsAppConfig {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim() || '';
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || '';
  const businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim() || undefined;
  const apiVersion = process.env.WHATSAPP_API_VERSION?.trim() || 'v22.0';

  const missing: string[] = [];
  if (!accessToken) missing.push('WHATSAPP_ACCESS_TOKEN');
  if (!phoneNumberId) missing.push('WHATSAPP_PHONE_NUMBER_ID');

  if (missing.length > 0) {
    throw new Error(
      `Missing required Meta WhatsApp configuration: ${missing.join(', ')}.`
    );
  }

  if (!/^v\d+\.\d+$/.test(apiVersion)) {
    throw new Error(
      `Invalid WHATSAPP_API_VERSION "${apiVersion}". Expected format like "v22.0".`
    );
  }

  return {
    accessToken,
    phoneNumberId,
    businessAccountId,
    apiVersion,
  };
}

export interface MetaTemplateComponent {
  type: 'body' | 'button';
  sub_type?: 'url';
  index?: string;
  parameters: Array<{ type: 'text'; text: string }>;
}

export interface ResolvedMetaTemplate {
  metaTemplateName: string;
  languageCode: string;
  components: MetaTemplateComponent[];
}

export function resolveMetaTemplateConfig(
  internalTemplateName: string,
  params: Record<string, string>
): ResolvedMetaTemplate {
  const languageCode = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || 'en';
  const hasCopyButton =
    process.env.WHATSAPP_OTP_TEMPLATE_HAS_COPY_BUTTON?.trim().toLowerCase() === 'true';

  if (internalTemplateName === 'admin_login_otp') {
    const metaTemplateName =
      process.env.WHATSAPP_TEMPLATE_LOGIN_OTP?.trim() || 'admin_login_otp';
    const code = params.code ?? '';
    const components: MetaTemplateComponent[] = [
      {
        type: 'body',
        parameters: [{ type: 'text', text: code }],
      },
    ];
    if (hasCopyButton) {
      components.push({
        type: 'button',
        sub_type: 'url',
        index: '0',
        parameters: [{ type: 'text', text: code }],
      });
    }
    return { metaTemplateName, languageCode, components };
  }

  if (internalTemplateName === 'admin_password_reset_otp') {
    const metaTemplateName =
      process.env.WHATSAPP_TEMPLATE_RESET_OTP?.trim() || 'admin_password_reset_otp';
    const code = params.code ?? '';
    const components: MetaTemplateComponent[] = [
      {
        type: 'body',
        parameters: [{ type: 'text', text: code }],
      },
    ];
    if (hasCopyButton) {
      components.push({
        type: 'button',
        sub_type: 'url',
        index: '0',
        parameters: [{ type: 'text', text: code }],
      });
    }
    return { metaTemplateName, languageCode, components };
  }

  if (internalTemplateName === 'admin_password_setup') {
    const metaTemplateName =
      process.env.WHATSAPP_TEMPLATE_STAFF_SETUP?.trim() || 'admin_password_setup';
    const orderedValues = [
      params.fullName ?? '',
      params.email ?? '',
      params.whatsappNumber ?? '',
      params.setupUrl ?? '',
    ].filter((v) => v.length > 0);

    return {
      metaTemplateName,
      languageCode,
      components:
        orderedValues.length > 0
          ? [
              {
                type: 'body',
                parameters: orderedValues.map((text) => ({ type: 'text', text })),
              },
            ]
          : [],
    };
  }

  const values = Object.entries(params)
    .filter(([key]) => key !== 'message')
    .map(([, value]) => ({ type: 'text' as const, text: value }));

  return {
    metaTemplateName: internalTemplateName,
    languageCode,
    components: values.length > 0 ? [{ type: 'body', parameters: values }] : [],
  };
}

export function buildMetaTemplatePayload(
  to: string,
  internalTemplateName: string,
  params: Record<string, string>
) {
  const resolved = resolveMetaTemplateConfig(internalTemplateName, params);
  return {
    messaging_product: 'whatsapp' as const,
    recipient_type: 'individual' as const,
    to,
    type: 'template' as const,
    template: {
      name: resolved.metaTemplateName,
      language: { code: resolved.languageCode },
      ...(resolved.components.length > 0
        ? { components: resolved.components }
        : {}),
    },
  };
}

export function buildMetaTextPayload(
  to: string,
  body: string,
  previewUrl = false
) {
  return {
    messaging_product: 'whatsapp' as const,
    recipient_type: 'individual' as const,
    to,
    type: 'text' as const,
    text: {
      preview_url: previewUrl,
      body,
    },
  };
}

export function buildMetaMediaPayload(
  to: string,
  input: Omit<WhatsAppMediaMessageInput, 'to'>
) {
  const mediaObject: Record<string, string> = {};
  if (input.mediaId) {
    mediaObject.id = input.mediaId;
  } else if (input.link) {
    mediaObject.link = input.link;
  }
  if (input.caption && input.type !== 'audio') {
    mediaObject.caption = input.caption;
  }
  if (input.filename && input.type === 'document') {
    mediaObject.filename = input.filename;
  }

  return {
    messaging_product: 'whatsapp' as const,
    recipient_type: 'individual' as const,
    to,
    type: input.type,
    [input.type]: mediaObject,
  };
}

export function parseMetaGraphError(
  status: number,
  body: unknown
): { code?: string; message: string } {
  const errObj =
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'object' &&
    body.error !== null
      ? (body.error as Record<string, unknown>)
      : null;

  const rawCode =
    errObj && (typeof errObj.code === 'number' || typeof errObj.code === 'string')
      ? String(errObj.code)
      : undefined;
  const rawMessage =
    errObj && typeof errObj.message === 'string'
      ? errObj.message
      : `Meta WhatsApp API returned HTTP ${status}.`;

  if (rawCode === '190') {
    return {
      code: rawCode,
      message: 'Meta WhatsApp access token is invalid or expired.',
    };
  }
  if (rawCode === '131030' || rawCode === '131026') {
    return {
      code: rawCode,
      message: 'Recipient WhatsApp phone number is invalid or not registered on WhatsApp.',
    };
  }
  if (rawCode === '132000' || rawCode === '132001' || rawCode === '132012') {
    return {
      code: rawCode,
      message: 'Meta WhatsApp template is missing, unapproved, or has mismatched parameters.',
    };
  }

  return {
    code: rawCode,
    message: rawMessage,
  };
}

async function persistOutboundMessageLog(data: {
  providerMessageId: string;
  messageType: WhatsAppMessageType;
  recipientNumber: string;
  templateName?: string;
  status: WhatsAppDeliveryStatus;
  errorCode?: string;
  errorDetails?: string;
}): Promise<void> {
  try {
    await prisma.whatsAppMessageLog.create({
      data: {
        providerMessageId: data.providerMessageId,
        direction: WhatsAppMessageDirection.OUTBOUND,
        messageType: data.messageType,
        recipientNumber: data.recipientNumber,
        templateName: data.templateName ?? null,
        status: data.status,
        errorCode: data.errorCode ?? null,
        errorDetails: data.errorDetails ?? null,
        sentAt: data.status === WhatsAppDeliveryStatus.SENT ? new Date() : null,
      },
    });
  } catch (error) {
    console.error(
      '[WhatsAppMessageLog] Failed to persist outbound log:',
      error instanceof Error ? error.message : error
    );
  }
}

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

    await persistOutboundMessageLog({
      providerMessageId,
      messageType: WhatsAppMessageType.TEMPLATE,
      recipientNumber: input.to,
      templateName: input.templateName,
      status: WhatsAppDeliveryStatus.SENT,
    });

    return {
      success: true,
      providerMessageId,
    };
  }

  async sendTextMessage(input: WhatsAppTextMessageInput): Promise<WhatsAppSendResult> {
    const providerMessageId = `console-${crypto.randomUUID()}`;
    console.log('[ConsoleWhatsAppProvider] Outbound text message:', {
      providerMessageId,
      to: input.to,
    });

    await persistOutboundMessageLog({
      providerMessageId,
      messageType: WhatsAppMessageType.TEXT,
      recipientNumber: input.to,
      status: WhatsAppDeliveryStatus.SENT,
    });

    return { success: true, providerMessageId };
  }

  async sendMediaMessage(input: WhatsAppMediaMessageInput): Promise<WhatsAppSendResult> {
    const providerMessageId = `console-${crypto.randomUUID()}`;
    console.log('[ConsoleWhatsAppProvider] Outbound media message:', {
      providerMessageId,
      to: input.to,
      type: input.type,
    });

    const typeMap: Record<WhatsAppMediaType, WhatsAppMessageType> = {
      image: WhatsAppMessageType.IMAGE,
      document: WhatsAppMessageType.DOCUMENT,
      video: WhatsAppMessageType.VIDEO,
      audio: WhatsAppMessageType.AUDIO,
    };

    await persistOutboundMessageLog({
      providerMessageId,
      messageType: typeMap[input.type],
      recipientNumber: input.to,
      status: WhatsAppDeliveryStatus.SENT,
    });

    return { success: true, providerMessageId };
  }
}

export class MetaWhatsAppCloudProvider implements WhatsAppProvider {
  private async postGraphMessage(
    payload: Record<string, unknown>,
    meta: {
      recipientNumber: string;
      messageType: WhatsAppMessageType;
      templateName?: string;
    }
  ): Promise<WhatsAppSendResult> {
    let config: MetaWhatsAppConfig;
    try {
      config = getMetaWhatsAppConfig();
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Invalid Meta WhatsApp configuration.',
      };
    }

    const endpoint = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), META_REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const responseBody = (await response.json().catch(() => null)) as
        | { messages?: Array<{ id?: string }>; error?: unknown }
        | null;

      if (!response.ok) {
        const parsedError = parseMetaGraphError(response.status, responseBody);
        const failureId = `meta-failed-${crypto.randomUUID()}`;
        await persistOutboundMessageLog({
          providerMessageId: failureId,
          messageType: meta.messageType,
          recipientNumber: meta.recipientNumber,
          templateName: meta.templateName,
          status: WhatsAppDeliveryStatus.FAILED,
          errorCode: parsedError.code,
          errorDetails: parsedError.message,
        });
        console.error('[MetaWhatsAppCloudProvider] API error:', {
          status: response.status,
          code: parsedError.code,
          message: parsedError.message,
        });
        return {
          success: false,
          error: parsedError.message,
          errorCode: parsedError.code,
        };
      }

      const messageId = responseBody?.messages?.[0]?.id;
      if (!messageId) {
        return {
          success: false,
          error: 'Meta WhatsApp API response did not include a message ID.',
        };
      }

      await persistOutboundMessageLog({
        providerMessageId: messageId,
        messageType: meta.messageType,
        recipientNumber: meta.recipientNumber,
        templateName: meta.templateName,
        status: WhatsAppDeliveryStatus.SENT,
      });

      return {
        success: true,
        providerMessageId: messageId,
      };
    } catch (error) {
      const isAbort = error instanceof Error && error.name === 'AbortError';
      const message = isAbort
        ? 'Meta WhatsApp API request timed out.'
        : 'Network error while contacting Meta WhatsApp API.';
      console.error('[MetaWhatsAppCloudProvider] Request failed:', message);
      return {
        success: false,
        error: message,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async sendMessage(input: WhatsAppSendMessageInput): Promise<WhatsAppSendResult> {
    const recipient = formatWhatsAppRecipient(input.to);
    if (!recipient) {
      return {
        success: false,
        error: 'Invalid recipient WhatsApp phone number.',
      };
    }

    const payload = buildMetaTemplatePayload(
      recipient,
      input.templateName,
      input.params
    );

    return this.postGraphMessage(payload, {
      recipientNumber: recipient,
      messageType: WhatsAppMessageType.TEMPLATE,
      templateName: payload.template.name,
    });
  }

  async sendTextMessage(input: WhatsAppTextMessageInput): Promise<WhatsAppSendResult> {
    const recipient = formatWhatsAppRecipient(input.to);
    if (!recipient) {
      return {
        success: false,
        error: 'Invalid recipient WhatsApp phone number.',
      };
    }
    if (!input.body.trim()) {
      return {
        success: false,
        error: 'Message text body cannot be empty.',
      };
    }

    const payload = buildMetaTextPayload(recipient, input.body, input.previewUrl);
    return this.postGraphMessage(payload, {
      recipientNumber: recipient,
      messageType: WhatsAppMessageType.TEXT,
    });
  }

  async sendMediaMessage(input: WhatsAppMediaMessageInput): Promise<WhatsAppSendResult> {
    const recipient = formatWhatsAppRecipient(input.to);
    if (!recipient) {
      return {
        success: false,
        error: 'Invalid recipient WhatsApp phone number.',
      };
    }
    if (!input.link && !input.mediaId) {
      return {
        success: false,
        error: 'Either media link or mediaId is required.',
      };
    }

    const typeMap: Record<WhatsAppMediaType, WhatsAppMessageType> = {
      image: WhatsAppMessageType.IMAGE,
      document: WhatsAppMessageType.DOCUMENT,
      video: WhatsAppMessageType.VIDEO,
      audio: WhatsAppMessageType.AUDIO,
    };

    const payload = buildMetaMediaPayload(recipient, input);
    return this.postGraphMessage(payload, {
      recipientNumber: recipient,
      messageType: typeMap[input.type],
    });
  }
}

export function getWhatsAppProvider(): WhatsAppProvider {
  const mode = process.env.WHATSAPP_PROVIDER?.trim().toLowerCase() || 'console';

  if (mode === 'console') {
    return new ConsoleWhatsAppProvider();
  }
  if (mode === 'meta') {
    // Validate configuration eagerly so missing env vars produce a clear error.
    getMetaWhatsAppConfig();
    return new MetaWhatsAppCloudProvider();
  }

  throw new Error(
    `Unsupported WHATSAPP_PROVIDER "${mode}". Expected "console" or "meta".`
  );
}

/**
 * Active WhatsApp provider resolved dynamically from `WHATSAPP_PROVIDER`.
 * Never falls back to console when `WHATSAPP_PROVIDER=meta` is misconfigured.
 */
export const whatsappProvider: WhatsAppProvider = {
  async sendMessage(input) {
    try {
      return await getWhatsAppProvider().sendMessage(input);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'WhatsApp provider error.',
      };
    }
  },
  async sendTextMessage(input) {
    try {
      return await getWhatsAppProvider().sendTextMessage(input);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'WhatsApp provider error.',
      };
    }
  },
  async sendMediaMessage(input) {
    try {
      return await getWhatsAppProvider().sendMediaMessage(input);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'WhatsApp provider error.',
      };
    }
  },
};

// --- Webhook verification & processing helpers ---

export function verifyMetaWebhookSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  appSecret: string | undefined
): boolean {
  if (!appSecret || !signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', appSecret)
    .update(rawBody, 'utf8')
    .digest('hex');
  const providedHex = signatureHeader.slice('sha256='.length).toLowerCase();

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const providedBuf = Buffer.from(providedHex, 'utf8');

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

const STATUS_RANK: Record<WhatsAppDeliveryStatus, number> = {
  [WhatsAppDeliveryStatus.PENDING]: 0,
  [WhatsAppDeliveryStatus.SENT]: 1,
  [WhatsAppDeliveryStatus.DELIVERED]: 2,
  [WhatsAppDeliveryStatus.READ]: 3,
  [WhatsAppDeliveryStatus.FAILED]: 4,
  [WhatsAppDeliveryStatus.RECEIVED]: 5,
};

function mapMetaStatus(status: string): WhatsAppDeliveryStatus | null {
  switch (status) {
    case 'sent':
      return WhatsAppDeliveryStatus.SENT;
    case 'delivered':
      return WhatsAppDeliveryStatus.DELIVERED;
    case 'read':
      return WhatsAppDeliveryStatus.READ;
    case 'failed':
      return WhatsAppDeliveryStatus.FAILED;
    default:
      return null;
  }
}

function mapInboundMessageType(type: string): WhatsAppMessageType {
  switch (type) {
    case 'image':
      return WhatsAppMessageType.IMAGE;
    case 'document':
      return WhatsAppMessageType.DOCUMENT;
    case 'video':
      return WhatsAppMessageType.VIDEO;
    case 'audio':
      return WhatsAppMessageType.AUDIO;
    default:
      return WhatsAppMessageType.TEXT;
  }
}

export async function processMetaWebhookPayload(payload: unknown): Promise<{
  processedMessages: number;
  processedStatuses: number;
}> {
  if (typeof payload !== 'object' || payload === null) {
    return { processedMessages: 0, processedStatuses: 0 };
  }

  const entries = Array.isArray((payload as { entry?: unknown[] }).entry)
    ? (payload as { entry: unknown[] }).entry
    : [];

  let processedMessages = 0;
  let processedStatuses = 0;

  for (const entry of entries) {
    if (typeof entry !== 'object' || entry === null) continue;
    const changes = Array.isArray((entry as { changes?: unknown[] }).changes)
      ? (entry as { changes: unknown[] }).changes
      : [];

    for (const change of changes) {
      if (typeof change !== 'object' || change === null) continue;
      const value = (change as { value?: Record<string, unknown> }).value;
      if (!value || typeof value !== 'object') continue;

      const displayPhone =
        typeof value.metadata === 'object' &&
        value.metadata !== null &&
        typeof (value.metadata as Record<string, unknown>).display_phone_number === 'string'
          ? String((value.metadata as Record<string, unknown>).display_phone_number)
          : null;

      // 1. Outbound status updates (sent, delivered, read, failed)
      const statuses = Array.isArray(value.statuses) ? value.statuses : [];
      for (const item of statuses) {
        if (typeof item !== 'object' || item === null) continue;
        const st = item as Record<string, unknown>;
        const wamid = typeof st.id === 'string' ? st.id : '';
        const nextStatus =
          typeof st.status === 'string' ? mapMetaStatus(st.status) : null;
        if (!wamid || !nextStatus) continue;

        const eventTime =
          typeof st.timestamp === 'string' && /^\d+$/.test(st.timestamp)
            ? new Date(Number(st.timestamp) * 1000)
            : new Date();

        const firstError =
          Array.isArray(st.errors) &&
          st.errors.length > 0 &&
          typeof st.errors[0] === 'object' &&
          st.errors[0] !== null
            ? (st.errors[0] as Record<string, unknown>)
            : null;
        const errorCode =
          firstError && (typeof firstError.code === 'number' || typeof firstError.code === 'string')
            ? String(firstError.code)
            : null;
        const errorDetails = firstError
          ? typeof firstError.message === 'string'
            ? firstError.message
            : typeof firstError.title === 'string'
              ? firstError.title
              : null
          : null;

        const existing = await prisma.whatsAppMessageLog.findUnique({
          where: { providerMessageId: wamid },
          select: { id: true, status: true },
        });

        if (!existing) {
          await prisma.whatsAppMessageLog.create({
            data: {
              providerMessageId: wamid,
              direction: WhatsAppMessageDirection.OUTBOUND,
              messageType: WhatsAppMessageType.TEMPLATE,
              recipientNumber:
                typeof st.recipient_id === 'string' ? st.recipient_id : null,
              status: nextStatus,
              errorCode,
              errorDetails,
              sentAt: nextStatus === WhatsAppDeliveryStatus.SENT ? eventTime : null,
              deliveredAt:
                nextStatus === WhatsAppDeliveryStatus.DELIVERED ? eventTime : null,
              readAt: nextStatus === WhatsAppDeliveryStatus.READ ? eventTime : null,
            },
          });
          processedStatuses += 1;
          continue;
        }

        // Idempotent monotonic status progression
        if (STATUS_RANK[nextStatus] <= STATUS_RANK[existing.status]) {
          continue;
        }

        await prisma.whatsAppMessageLog.update({
          where: { providerMessageId: wamid },
          data: {
            status: nextStatus,
            ...(nextStatus === WhatsAppDeliveryStatus.SENT ? { sentAt: eventTime } : {}),
            ...(nextStatus === WhatsAppDeliveryStatus.DELIVERED
              ? { deliveredAt: eventTime }
              : {}),
            ...(nextStatus === WhatsAppDeliveryStatus.READ ? { readAt: eventTime } : {}),
            ...(nextStatus === WhatsAppDeliveryStatus.FAILED
              ? { errorCode, errorDetails }
              : {}),
          },
        });
        processedStatuses += 1;
      }

      // 2. Inbound customer messages (idempotent by providerMessageId)
      const messages = Array.isArray(value.messages) ? value.messages : [];
      for (const item of messages) {
        if (typeof item !== 'object' || item === null) continue;
        const msg = item as Record<string, unknown>;
        const wamid = typeof msg.id === 'string' ? msg.id : '';
        if (!wamid) continue;

        const existing = await prisma.whatsAppMessageLog.findUnique({
          where: { providerMessageId: wamid },
          select: { id: true },
        });
        if (existing) {
          // Duplicate webhook event — ignore safely
          continue;
        }

        await prisma.whatsAppMessageLog.create({
          data: {
            providerMessageId: wamid,
            direction: WhatsAppMessageDirection.INBOUND,
            messageType: mapInboundMessageType(
              typeof msg.type === 'string' ? msg.type : 'text'
            ),
            senderNumber: typeof msg.from === 'string' ? msg.from : null,
            recipientNumber: displayPhone,
            status: WhatsAppDeliveryStatus.RECEIVED,
          },
        });
        processedMessages += 1;
      }
    }
  }

  return { processedMessages, processedStatuses };
}
