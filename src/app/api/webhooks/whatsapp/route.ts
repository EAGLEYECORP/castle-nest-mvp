import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auditLog } from "@/lib/governance";

/** Meta Webhook verification handshake: GET /api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=...&hub.challenge=... */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN || "castle-nest-verify-token";

  if (mode === "subscribe" && token === expected && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

/** Inbound WhatsApp Business API message -> Buyer Agent pipeline. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as WhatsAppPayload | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const text = extractInboundText(body);
  const sender = extractSender(body);
  if (!text || !sender) {
    // Meta also sends delivery/status updates; acknowledge without processing.
    return NextResponse.json({ received: true, ignored: true });
  }

  await auditLog({
    actor: "webhook:whatsapp",
    action: "WHATSAPP_INBOUND",
    entityType: "Message",
    payload: { sender, text },
  });

  // Route directly into the Buyer Agent pipeline (internal fetch to the same app origin).
  const origin = req.nextUrl.origin;
  const result = await fetch(`${origin}/api/agents/buyer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: text,
      channel: "WHATSAPP",
      phone: sender,
      name: body?.contacts?.[0]?.profile?.name,
    }),
  }).catch((err) => {
    console.error("[whatsapp] buyer agent call failed", err);
    return null;
  });

  const agent = result?.ok ? await result.json() : null;

  // Outbound delivery stub: when WHATSAPP_TOKEN is set, call Meta Cloud API; otherwise log to console/DB.
  if (agent?.reply) {
    if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
      try {
        await fetch(
          `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: sender,
              type: "text",
              text: { body: agent.reply },
            }),
          }
        );
      } catch (err) {
        console.error("[whatsapp] outbound send failed", err);
      }
    } else {
      console.log(`[whatsapp:stub] to=${sender} reply=${agent.reply.slice(0, 160)}...`);
    }
  }

  return NextResponse.json({ received: true, leadId: agent?.leadId ?? null, score: agent?.score ?? null });
}

type WhatsAppPayload = {
  contacts?: Array<{ profile?: { name?: string } }>;
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: Array<{ from?: string; text?: { body?: string } }>;
      };
    }>;
  }>;
};

function extractInboundText(body: WhatsAppPayload): string | null {
  return body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body ?? null;
}

function extractSender(body: WhatsAppPayload): string | null {
  return body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.from ?? null;
}
