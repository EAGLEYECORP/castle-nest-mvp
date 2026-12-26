import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auditLog } from "@/lib/governance";

const feedSchema = z.object({
  source: z.enum(["DEVELOPER", "SECONDARY", "FEED"]).default("FEED"),
  properties: z.array(
    z.object({
      externalId: z.string().min(1),
      title: z.string().min(1),
      description: z.string().default(""),
      area: z.string().min(1),
      developer: z.string().optional(),
      type: z.string().default("Apartment"),
      bedrooms: z.coerce.number().int().min(0).default(0),
      bathrooms: z.coerce.number().int().min(0).default(1),
      priceAed: z.coerce.number().int().positive(),
      sqft: z.coerce.number().int().positive(),
      status: z.enum(["AVAILABLE", "RESERVED", "SOLD"]).default("AVAILABLE"),
      images: z.array(z.string()).default([]),
    })
  ),
});

/**
 * External inventory provider ingestion adapter stub.
 * Normalizes payloads, upserts by externalId, marks feed listings absent from
 * the payload as inactive (SOLD), and writes an append-only AuditLog entry.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = feedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid feed payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const { source, properties } = parsed.data;
  let created = 0;
  let updated = 0;

  for (const item of properties) {
    const existing = await prisma.property.findUnique({ where: { externalId: item.externalId } });
    const data = {
      ...item,
      source,
      images: JSON.stringify(item.images),
    };
    if (existing) {
      await prisma.property.update({ where: { externalId: item.externalId }, data });
      updated++;
    } else {
      await prisma.property.create({ data });
      created++;
    }
  }

  // Mark listings from this feed source that are missing in the latest payload as inactive (SOLD).
  const seenIds = properties.map((p) => p.externalId);
  const deactivated = await prisma.property.updateMany({
    where: {
      source,
      status: "AVAILABLE",
      ...(seenIds.length ? { externalId: { notIn: seenIds } } : {}),
    },
    data: { status: "SOLD" },
  });

  await auditLog({
    actor: "api:properties/sync",
    action: "INVENTORY_FEED_SYNC",
    entityType: "Property",
    payload: { source, received: properties.length, created, updated, deactivated: deactivated.count },
  });

  return NextResponse.json({
    ok: true,
    source,
    received: properties.length,
    created,
    updated,
    deactivated: deactivated.count,
  });
}
