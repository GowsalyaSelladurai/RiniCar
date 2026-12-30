import dotenv from 'dotenv';
import argon2 from 'argon2';
import { PrismaClient, AdminRole, AdminStatus } from '@prisma/client';

// Load .env.local first (Next.js convention) then .env; existing shell env vars win.
dotenv.config({ path: '.env.local' });
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim();
  const whatsappNumber = process.env.SUPER_ADMIN_WHATSAPP?.trim();
  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!email || !whatsappNumber || !password) {
    console.error(
      'Missing required environment variables: SUPER_ADMIN_EMAIL, SUPER_ADMIN_WHATSAPP, and SUPER_ADMIN_PASSWORD must all be set.'
    );
    process.exitCode = 1;
    return;
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

  // Application invariant: enforce at most one SUPER_ADMIN row.
  const existing = await prisma.adminUser.findFirst({
    where: { role: AdminRole.SUPER_ADMIN },
  });

  if (existing) {
    const updated = await prisma.adminUser.update({
      where: { id: existing.id },
      data: {
        email,
        whatsappNumber,
        passwordHash,
      },
    });
    console.log(
      `Rotated SUPER_ADMIN credentials (${updated.email} / ${updated.whatsappNumber}, id: ${updated.id}). Sign in with your email or WhatsApp number.`
    );
  } else {
    const created = await prisma.adminUser.create({
      data: {
        username: 'superadmin',
        email,
        whatsappNumber,
        fullName: 'Super Admin',
        passwordHash,
        role: AdminRole.SUPER_ADMIN,
        status: AdminStatus.ACTIVE,
        active: true,
      },
    });
    console.log(
      `Created SUPER_ADMIN user (${created.email} / ${created.whatsappNumber}, id: ${created.id}). Sign in with your email or WhatsApp number.`
    );
  }
}

main()
  .catch((error) => {
    console.error('Failed to seed SUPER_ADMIN:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
