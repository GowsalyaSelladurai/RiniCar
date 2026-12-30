import { NextRequest, NextResponse } from 'next/server';
import { AdminRole, type Prisma } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import { requireAdminAuth, requireRole } from '@backend/middleware/requireAdminAuth';

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;

export async function GET(request: NextRequest) {
  const auth = await requireAdminAuth(request);
  if (auth.error) return auth.error;

  const roleError = requireRole(auth.user, [AdminRole.SUPER_ADMIN]);
  if (roleError) return roleError;

  const { searchParams } = request.nextUrl;

  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const rawPageSize = Number(searchParams.get('pageSize') ?? String(DEFAULT_PAGE_SIZE));
  const pageSize =
    Number.isFinite(rawPageSize) && rawPageSize >= 1
      ? Math.min(MAX_PAGE_SIZE, Math.floor(rawPageSize))
      : DEFAULT_PAGE_SIZE;

  const action = searchParams.get('action')?.trim() || undefined;
  const adminUserId = searchParams.get('adminUserId')?.trim() || undefined;
  const fromParam = searchParams.get('from')?.trim();
  const toParam = searchParams.get('to')?.trim();

  const createdAtFilter: Prisma.DateTimeFilter = {};
  if (fromParam) {
    const fromDate = new Date(fromParam);
    if (Number.isNaN(fromDate.getTime())) {
      return NextResponse.json({ error: 'Invalid "from" date parameter' }, { status: 400 });
    }
    createdAtFilter.gte = fromDate;
  }
  if (toParam) {
    const toDate = new Date(toParam);
    if (Number.isNaN(toDate.getTime())) {
      return NextResponse.json({ error: 'Invalid "to" date parameter' }, { status: 400 });
    }
    createdAtFilter.lte = toDate;
  }

  const where: Prisma.ActivityLogWhereInput = {
    // Unconditionally exclude SUPER_ADMIN actions and unmatched/null-actor rows
    // (such as LOGIN_FAILED attempts that have no linked ADMIN_STAFF user).
    adminUser: {
      is: {
        role: AdminRole.ADMIN_STAFF,
      },
    },
    ...(action ? { action } : {}),
    ...(adminUserId ? { adminUserId } : {}),
    ...(fromParam || toParam ? { createdAt: createdAtFilter } : {}),
  };

  const skip = (page - 1) * pageSize;

  const [items, total] = await prisma.$transaction([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.activityLog.count({ where }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
  });
}
