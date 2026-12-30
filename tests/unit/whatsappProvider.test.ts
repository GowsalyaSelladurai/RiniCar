import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import { prisma } from '../../src/backend/config/prisma';
import {
  ConsoleWhatsAppProvider,
  MetaWhatsAppCloudProvider,
  buildMetaMediaPayload,
  buildMetaTemplatePayload,
  buildMetaTextPayload,
  formatWhatsAppRecipient,
  getMetaWhatsAppConfig,
  getWhatsAppProvider,
  parseMetaGraphError,
  processMetaWebhookPayload,
  verifyMetaWebhookSignature,
  whatsappProvider,
} from '../../src/backend/services/whatsappProvider';
import {
  GET as webhookGet,
  POST as webhookPost,
} from '../../src/app/api/webhooks/whatsapp/route';

function withEnv(vars: Record<string, string | undefined>, fn: () => void | Promise<void>) {
  const previous: Record<string, string | undefined> = {};
  for (const key of Object.keys(vars)) {
    previous[key] = process.env[key];
    if (vars[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = vars[key];
    }
  }
  return Promise.resolve(fn()).finally(() => {
    for (const key of Object.keys(vars)) {
      if (previous[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous[key];
      }
    }
  });
}

test('formatWhatsAppRecipient formats Indian and international numbers', () => {
  assert.equal(formatWhatsAppRecipient('9876543210'), '919876543210');
  assert.equal(formatWhatsAppRecipient('09876543210'), '919876543210');
  assert.equal(formatWhatsAppRecipient('+91 98765 43210'), '919876543210');
  assert.equal(formatWhatsAppRecipient('00919876543210'), '919876543210');
  assert.equal(formatWhatsAppRecipient('919876543210'), '919876543210');
  assert.equal(formatWhatsAppRecipient('+44 7911 123456'), '447911123456');
  assert.equal(formatWhatsAppRecipient('12345'), null);
  assert.equal(formatWhatsAppRecipient(''), null);
});

test('buildMetaTemplatePayload maps OTP and staff setup templates with env overrides', async () => {
  await withEnv(
    {
      WHATSAPP_TEMPLATE_LANGUAGE: 'en_US',
      WHATSAPP_TEMPLATE_LOGIN_OTP: 'custom_login_otp',
      WHATSAPP_OTP_TEMPLATE_HAS_COPY_BUTTON: 'true',
    },
    () => {
      const otpPayload = buildMetaTemplatePayload('919876543210', 'admin_login_otp', {
        fullName: 'Super Admin',
        code: '123456',
      });
      assert.equal(otpPayload.to, '919876543210');
      assert.equal(otpPayload.template.name, 'custom_login_otp');
      assert.equal(otpPayload.template.language.code, 'en_US');
      assert.equal(otpPayload.template.components?.length, 2);
      assert.deepEqual(otpPayload.template.components?.[0], {
        type: 'body',
        parameters: [{ type: 'text', text: '123456' }],
      });
      assert.deepEqual(otpPayload.template.components?.[1], {
        type: 'button',
        sub_type: 'url',
        index: '0',
        parameters: [{ type: 'text', text: '123456' }],
      });

      const staffPayload = buildMetaTemplatePayload('919876543210', 'admin_password_setup', {
        fullName: 'Vikram',
        email: 'vikram@rinicarcare.in',
        whatsappNumber: '9876543210',
        setupUrl: 'https://example.com/setup?token=abc',
        message: 'ignored-in-meta-params',
      });
      assert.equal(staffPayload.template.name, 'admin_password_setup');
      assert.deepEqual(staffPayload.template.components?.[0], {
        type: 'body',
        parameters: [
          { type: 'text', text: 'Vikram' },
          { type: 'text', text: 'vikram@rinicarcare.in' },
          { type: 'text', text: '9876543210' },
          { type: 'text', text: 'https://example.com/setup?token=abc' },
        ],
      });
    }
  );
});

test('buildMetaTextPayload and buildMetaMediaPayload construct valid payloads', () => {
  const textPayload = buildMetaTextPayload('919876543210', 'Hello!', true);
  assert.deepEqual(textPayload, {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: '919876543210',
    type: 'text',
    text: { preview_url: true, body: 'Hello!' },
  });

  const docPayload = buildMetaMediaPayload('919876543210', {
    type: 'document',
    link: 'https://example.com/invoice.pdf',
    caption: 'Your Invoice',
    filename: 'invoice.pdf',
  });
  assert.deepEqual(docPayload, {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: '919876543210',
    type: 'document',
    document: {
      link: 'https://example.com/invoice.pdf',
      caption: 'Your Invoice',
      filename: 'invoice.pdf',
    },
  });
});

test('provider selection and missing Meta env validation', async () => {
  await withEnv({ WHATSAPP_PROVIDER: 'console' }, () => {
    assert.ok(getWhatsAppProvider() instanceof ConsoleWhatsAppProvider);
  });

  await withEnv(
    {
      WHATSAPP_PROVIDER: 'meta',
      WHATSAPP_ACCESS_TOKEN: undefined,
      WHATSAPP_PHONE_NUMBER_ID: undefined,
    },
    async () => {
      assert.throws(() => getMetaWhatsAppConfig(), /WHATSAPP_ACCESS_TOKEN/);
      assert.throws(() => getWhatsAppProvider(), /Missing required Meta WhatsApp/);
      const res = await whatsappProvider.sendMessage({
        to: '9876543210',
        templateName: 'admin_login_otp',
        params: { code: '123456' },
      });
      assert.equal(res.success, false);
      assert.match(res.error ?? '', /Missing required Meta WhatsApp/);
    }
  );

  await withEnv(
    {
      WHATSAPP_PROVIDER: 'meta',
      WHATSAPP_ACCESS_TOKEN: 'test-token',
      WHATSAPP_PHONE_NUMBER_ID: '123456789',
      WHATSAPP_API_VERSION: 'v22.0',
    },
    () => {
      assert.ok(getWhatsAppProvider() instanceof MetaWhatsAppCloudProvider);
    }
  );
});

test('MetaWhatsAppCloudProvider handles mocked API success and error responses', async () => {
  const originalFetch = globalThis.fetch;
  const originalCreate = prisma.whatsAppMessageLog.create;
  const loggedRecords: Array<Record<string, unknown>> = [];

  (prisma.whatsAppMessageLog as unknown as { create: (args: { data: Record<string, unknown> }) => Promise<unknown> }).create =
    async (args) => {
      loggedRecords.push(args.data);
      return args.data;
    };

  try {
    await withEnv(
      {
        WHATSAPP_PROVIDER: 'meta',
        WHATSAPP_ACCESS_TOKEN: 'secret-token',
        WHATSAPP_PHONE_NUMBER_ID: '999888777',
        WHATSAPP_API_VERSION: 'v22.0',
      },
      async () => {
        // 1. Success response
        globalThis.fetch = (async () =>
          new Response(
            JSON.stringify({ messages: [{ id: 'wamid.test.success.1' }] }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )) as typeof fetch;

        const okRes = await whatsappProvider.sendMessage({
          to: '9876543210',
          templateName: 'admin_login_otp',
          params: { fullName: 'Admin', code: '654321' },
        });
        assert.equal(okRes.success, true);
        assert.equal(okRes.providerMessageId, 'wamid.test.success.1');

        // 2. Expired token (code 190)
        globalThis.fetch = (async () =>
          new Response(
            JSON.stringify({ error: { code: 190, message: 'Session has expired' } }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
          )) as typeof fetch;

        const errRes = await whatsappProvider.sendTextMessage({
          to: '9876543210',
          body: 'Test',
        });
        assert.equal(errRes.success, false);
        assert.equal(errRes.errorCode, '190');
        assert.match(errRes.error ?? '', /invalid or expired/i);

        // 3. Template error (code 132001)
        const tplErr = parseMetaGraphError(404, {
          error: { code: 132001, message: 'Template name does not exist' },
        });
        assert.equal(tplErr.code, '132001');
        assert.match(tplErr.message, /unapproved|missing/i);
      }
    );
    assert.equal(loggedRecords.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
    prisma.whatsAppMessageLog.create = originalCreate;
  }
});

test('GET /api/webhooks/whatsapp verifies subscription and rejects invalid tokens', async () => {
  await withEnv({ WHATSAPP_VERIFY_TOKEN: 'my-verify-secret' }, async () => {
    const validReq = new NextRequest(
      'https://example.com/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=my-verify-secret&hub.challenge=challenge_123'
    );
    const validRes = await webhookGet(validReq);
    assert.equal(validRes.status, 200);
    assert.equal(await validRes.text(), 'challenge_123');

    const badReq = new NextRequest(
      'https://example.com/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong-token&hub.challenge=challenge_123'
    );
    const badRes = await webhookGet(badReq);
    assert.equal(badRes.status, 403);
  });
});

test('verifyMetaWebhookSignature and POST /api/webhooks/whatsapp validate HMAC-SHA256', async () => {
  const secret = 'app-secret-123';
  const body = JSON.stringify({ entry: [] });
  const sig =
    'sha256=' +
    crypto.createHmac('sha256', secret).update(body, 'utf8').digest('hex');

  assert.equal(verifyMetaWebhookSignature(body, sig, secret), true);
  assert.equal(verifyMetaWebhookSignature(body + ' ', sig, secret), false);
  assert.equal(verifyMetaWebhookSignature(body, 'sha256=deadbeef', secret), false);
  assert.equal(verifyMetaWebhookSignature(body, undefined, secret), false);

  await withEnv({ WHATSAPP_APP_SECRET: secret }, async () => {
    const invalidReq = new NextRequest('https://example.com/api/webhooks/whatsapp', {
      method: 'POST',
      headers: { 'x-hub-signature-256': 'sha256=invalid' },
      body,
    });
    const invalidRes = await webhookPost(invalidReq);
    assert.equal(invalidRes.status, 401);

    const validReq = new NextRequest('https://example.com/api/webhooks/whatsapp', {
      method: 'POST',
      headers: { 'x-hub-signature-256': sig },
      body,
    });
    const validRes = await webhookPost(validReq);
    assert.equal(validRes.status, 200);
  });
});

test('processMetaWebhookPayload handles status updates and duplicate events idempotently', async () => {
  const store = new Map<string, { id: string; status: string }>();
  const origFind = prisma.whatsAppMessageLog.findUnique;
  const origCreate = prisma.whatsAppMessageLog.create;
  const origUpdate = prisma.whatsAppMessageLog.update;

  (prisma.whatsAppMessageLog as unknown as Record<string, unknown>).findUnique = async ({
    where,
  }: {
    where: { providerMessageId: string };
  }) => store.get(where.providerMessageId) ?? null;

  (prisma.whatsAppMessageLog as unknown as Record<string, unknown>).create = async ({
    data,
  }: {
    data: { providerMessageId: string; status: string };
  }) => {
    const row = { id: data.providerMessageId, status: data.status };
    store.set(data.providerMessageId, row);
    return row;
  };

  (prisma.whatsAppMessageLog as unknown as Record<string, unknown>).update = async ({
    where,
    data,
  }: {
    where: { providerMessageId: string };
    data: { status: string };
  }) => {
    const row = store.get(where.providerMessageId)!;
    row.status = data.status;
    return row;
  };

  try {
    const webhookPayload = {
      entry: [
        {
          changes: [
            {
              value: {
                metadata: { display_phone_number: '919999999999' },
                statuses: [
                  { id: 'wamid.out.1', status: 'delivered', timestamp: '1700000000' },
                ],
                messages: [
                  { id: 'wamid.in.1', from: '919876543210', type: 'text' },
                ],
              },
            },
          ],
        },
      ],
    };

    const first = await processMetaWebhookPayload(webhookPayload);
    assert.deepEqual(first, { processedMessages: 1, processedStatuses: 1 });
    assert.equal(store.get('wamid.out.1')?.status, 'DELIVERED');
    assert.equal(store.get('wamid.in.1')?.status, 'RECEIVED');

    // Duplicate delivery should be ignored
    const duplicate = await processMetaWebhookPayload(webhookPayload);
    assert.deepEqual(duplicate, { processedMessages: 0, processedStatuses: 0 });
  } finally {
    prisma.whatsAppMessageLog.findUnique = origFind;
    prisma.whatsAppMessageLog.create = origCreate;
    prisma.whatsAppMessageLog.update = origUpdate;
  }
});
