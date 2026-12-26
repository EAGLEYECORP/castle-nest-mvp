import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auditLog } from "@/lib/governance";

const patchSchema = z.object({
  status: z.enum(["NEW", "QUALIFIED", "VIEWING", "WON", "LOST"]).optional(),
  score: z.coerce.number().int().min(0).max(100).optional(),
  assignedToId: z.string().nullable().optional(),
  notes: z.string().optional(),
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
  const lead = await prisma.lead.update({ where: { id }, data: parsed.data });
  await auditLog({
    actor: "api:leads/[id]",
    action: "LEAD_UPDATED",
    entityType: "Lead",
    entityId: id,
    payload: parsed.data,
  });
  return NextResponse.json({ lead });
}
