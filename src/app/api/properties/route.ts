import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { propertyQuerySchema } from "@/lib/parse";
import { auditLog } from "@/lib/governance";

const createSchema = z.object({
  externalId: z.string().optional(),
  source: z.enum(["DEVELOPER", "SECONDARY", "FEED"]).default("SECONDARY"),
  title: z.string().min(2),
  description: z.string().default(""),
  area: z.string().min(1),
  developer: z.string().optional(),
  type: z.string().min(1),
  bedrooms: z.coerce.number().int().min(0).default(0),
  bathrooms: z.coerce.number().int().min(0).default(1),
  priceAed: z.coerce.number().int().positive(),
  sqft: z.coerce.number().int().positive(),
  status: z.enum(["AVAILABLE", "RESERVED", "SOLD"]).default("AVAILABLE"),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const parsed = propertyQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  const f = parsed.success ? parsed.data : {};
  const where: Prisma.PropertyWhereInput = {};
  if (f.area) where.area = { contains: f.area };
  if (f.type) where.type = { contains: f.type };
  if (f.bedrooms !== undefined) where.bedrooms = f.bedrooms;
  if (f.source) where.source = f.source;
  if (f.minPrice !== undefined || f.maxPrice !== undefined) {
    where.priceAed = {
      ...(f.minPrice !== undefined ? { gte: f.minPrice } : {}),
      ...(f.maxPrice !== undefined ? { lte: f.maxPrice } : {}),
    };
  }
  const properties = await prisma.property.findMany({ where, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ count: properties.length, properties });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  }
  const property = await prisma.property.create({
    data: { ...parsed.data, images: JSON.stringify(parsed.data.images) },
  });
  await auditLog({
    actor: "api:properties",
    action: "PROPERTY_CREATED",
    entityType: "Property",
    entityId: property.id,
    payload: { title: property.title, priceAed: property.priceAed },
  });
  return NextResponse.json({ property }, { status: 201 });
}
