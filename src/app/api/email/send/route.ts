import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auditLog } from "@/lib/governance";

const emailSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1),
  body: z.string().min(1),
  leadId: z.string().optional(),
});

/**
 * Outbound email sender stub.
 * With EMAIL_API_KEY set, sends via Resend; otherwise logs to console, DB conversation,
 * and AuditLog without making any external network call.
 */
export async function POST(req: NextRequest) {
  const parsed = emailSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  }
  const { to, subject, body, leadId } = parsed.data;
  const key = process.env.EMAIL_API_KEY;

  let mode: "resend" | "stub" = "stub";
  let providerResponse: unknown = null;

  if (key) {
    mode = "resend";
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "noreply@castlenest.ae",
          to: [to],
          subject,
          text: body,
        }),
      });
      providerResponse = await res.json();
      if (!res.ok) {
        return NextResponse.json({ error: "Email provider error", providerResponse }, { status: 502 });
      }
    } catch (err) {
      console.error("[email] provider failure", err);
      return NextResponse.json({ error: "Email provider unreachable" }, { status: 502 });
    }
  } else {
    console.log(`[email:stub] to=${to} subject="${subject}" body="${body.slice(0, 160)}..."`);
  }

  let conversationId: string | undefined;
  const lead = leadId ? await prisma.lead.findUnique({ where: { id: leadId } }) : await prisma.lead.findFirst({ where: { email: to } });
  if (lead) {
    const conv = await prisma.conversation.findFirst({
      where: { leadId: lead.id, channel: "EMAIL" },
      orderBy: { createdAt: "desc" },
    });
    const record = conv ?? (await prisma.conversation.create({
      data: { leadId: lead.id, channel: "EMAIL", subject },
    }));
    conversationId = record.id;
    await prisma.message.create({
      data: { conversationId: record.id, direction: "OUTBOUND", body: `Subject: ${subject}\n\n${body}`, aiGenerated: false },
    });
  }

  await auditLog({
    actor: `api:email/send:${mode}`,
    action: "EMAIL_OUTBOUND",
    entityType: "Message",
    entityId: conversationId,
    payload: { to, subject, mode, providerResponse },
  });

  return NextResponse.json({ sent: true, mode, conversationId });
}
