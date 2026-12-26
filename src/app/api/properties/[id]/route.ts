import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auditLog } from "@/lib/governance";

const patchSchema = z.object({
  status: z.enum(["AVAILABLE", "RESERVED", "SOLD"]).optional(),
  featured: z.boolean().optional(),
  priceAed: z.coerce.number().int().positive().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }
  const property = await prisma.property.update({ where: { id }, data: parsed.data });
  await auditLog({
    actor: "api:properties/[id]",
    action: "PROPERTY_UPDATED",
    entityType: "Property",
    entityId: id,
    payload: parsed.data,
  });
  return NextResponse.json({ property });
}
