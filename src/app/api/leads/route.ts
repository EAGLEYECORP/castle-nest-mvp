import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { scoreLead, parseAreas } from "@/lib/scoring";
import { auditLog } from "@/lib/governance";

export const leadCreateSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  channel: z.enum(["WEB", "WHATSAPP", "EMAIL"]).default("WEB"),
  budgetAed: z.coerce.number().int().positive().optional().nullable(),
  preferredAreas: z.union([z.string(), z.array(z.string())]).optional(),
  bedrooms: z.coerce.number().int().min(0).optional().nullable(),
  intent: z.enum(["BUY", "INVEST"]).default("BUY"),
  message: z.string().optional(),
  propertyId: z.string().optional(),
  score: z.coerce.number().int().min(0).max(100).optional(),
  status: z.enum(["NEW", "QUALIFIED", "VIEWING", "WON", "LOST"]).optional(),
});

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status");
  const leads = await prisma.lead.findMany({
    where: status ? { status: status as "NEW" } : undefined,
    orderBy: [{ score: "desc" }, { createdAt: "desc" }],
    include: { assignedTo: { select: { name: true, email: true } } },
  });
  return NextResponse.json({ count: leads.length, leads });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = leadCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  }
  const { preferredAreas, ...rest } = parsed.data;
  const areas = parseAreas(preferredAreas);
  const { score } = scoreLead({ ...rest, preferredAreas: areas });

  const lead = await prisma.lead.create({
    data: {
      ...rest,
      preferredAreas: JSON.stringify(areas),
      score: rest.score ?? score,
      status: rest.status ?? (score >= 60 ? "QUALIFIED" : "NEW"),
    },
  });

  const conv = await prisma.conversation.create({
    data: {
      leadId: lead.id,
      channel: lead.channel,
      subject: rest.propertyId ? `Property enquiry ${rest.propertyId}` : "Website enquiry",
    },
  });
  if (rest.message) {
    await prisma.message.create({
      data: { conversationId: conv.id, direction: "INBOUND", body: rest.message, aiGenerated: false },
    });
  }
  await auditLog({
    actor: "api:leads",
    action: "LEAD_CREATED",
    entityType: "Lead",
    entityId: lead.id,
    payload: { name: lead.name, score: lead.score, channel: lead.channel },
  });

  return NextResponse.json({ lead }, { status: 201 });
}
