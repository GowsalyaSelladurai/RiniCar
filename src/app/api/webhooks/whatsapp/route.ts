import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  processMetaWebhookPayload,
  verifyMetaWebhookSignature,
} from '@backend/services/whatsappProvider';

function timingSafeStringEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Meta WhatsApp Cloud API webhook verification handshake.
 */
export async function GET(request: NextRequest) {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN?.trim();
  if (!verifyToken) {
    return NextResponse.json(
      { error: 'WHATSAPP_VERIFY_TOKEN is not configured.' },
      { status: 500 }
    );
  }

  const { searchParams } = request.nextUrl;
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (!mode || !token || !challenge) {
    return NextResponse.json(
      { error: 'Missing required webhook verification parameters.' },
      { status: 400 }
    );
  }

  if (mode !== 'subscribe' || !timingSafeStringEqual(token, verifyToken)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return new NextResponse(challenge, {
    status: 200,
    headers: { 'Content-Type': 'text/plain' },
  });
}

/**
 * Meta WhatsApp Cloud API webhook event receiver (status updates & inbound messages).
 */
export async function POST(request: NextRequest) {
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim();
  if (!appSecret) {
    return NextResponse.json(
      { error: 'WHATSAPP_APP_SECRET is not configured.' },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get('x-hub-signature-256');

  if (!verifyMetaWebhookSignature(rawBody, signature, appSecret)) {
    return NextResponse.json(
      { error: 'Invalid webhook signature.' },
      { status: 401 }
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  await processMetaWebhookPayload(payload);

  return NextResponse.json({ ok: true });
}
