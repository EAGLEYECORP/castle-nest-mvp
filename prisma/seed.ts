import { PrismaClient } from "@prisma/client";
import { PrismaBetterSQLite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const dbPath = `${process.cwd()}/prisma/dev.db`;
const adapter = new PrismaBetterSQLite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

const properties = [
  {
    externalId: "CN-DXB-001",
    source: "DEVELOPER" as const,
    title: "Address Sky View · Skyline 2BR",
    description:
      "Signature Downtown Dubai residence with direct Burj Khalifa views, hotel-grade services, and access to the Sky Deck infinity pool.",
    area: "Downtown Dubai",
    developer: "Emaar Properties",
    type: "Apartment",
    bedrooms: 2,
    bathrooms: 2,
    priceAed: 2950000,
    sqft: 1180,
    status: "AVAILABLE" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200",
      "https://images.unsplash.com/photo-1546412414-e1885259563a?w=1200",
    ]),
    featured: true,
  },
  {
    externalId: "CN-DXB-002",
    source: "SECONDARY" as const,
    title: "Marina Gate · Corner 2BR with Sea View",
    description:
      "Bright corner apartment in the sought-after Marina Gate tower, walking distance to the promenade and JBR beach.",
    area: "Dubai Marina",
    developer: "Select Group",
    type: "Apartment",
    bedrooms: 2,
    bathrooms: 3,
    priceAed: 2350000,
    sqft: 1320,
    status: "AVAILABLE" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?w=1200",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200",
    ]),
    featured: true,
  },
  {
    externalId: "CN-DXB-003",
    source: "DEVELOPER" as const,
    title: "Palm Jumeirah · beachfront 3BR Signature Villa",
    description:
      "Private beachfront villa on the Palm's frond with bespoke interiors, infinity pool, and panoramic Gulf views.",
    area: "Palm Jumeirah",
    developer: "Nakheel",
    type: "Villa",
    bedrooms: 3,
    bathrooms: 4,
    priceAed: 9500000,
    sqft: 3450,
    status: "AVAILABLE" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200",
    ]),
    featured: true,
  },
  {
    externalId: "CN-DXB-004",
    source: "SECONDARY" as const,
    title: "Business Bay · Canal-Facing 1BR Investment",
    description:
      "High-yield canal-facing one-bedroom apartment with strong short-term rental demand and immediate Rera-ready transfer.",
    area: "Business Bay",
    developer: "DAMAC Properties",
    type: "Apartment",
    bedrooms: 1,
    bathrooms: 2,
    priceAed: 1180000,
    sqft: 780,
    status: "AVAILABLE" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200",
    ]),
    featured: false,
  },
  {
    externalId: "CN-DXB-005",
    source: "DEVELOPER" as const,
    title: "Dubai Hills Estate · Parkside 3BR Townhouse",
    description:
      "Contemporary townhouse overlooking the golf course and central park, ideal for end-users seeking space and greenery.",
    area: "Dubai Hills Estate",
    developer: "Emaar Properties",
    type: "Townhouse",
    bedrooms: 3,
    bathrooms: 4,
    priceAed: 3850000,
    sqft: 2150,
    status: "AVAILABLE" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200",
    ]),
    featured: true,
  },
  {
    externalId: "CN-DXB-006",
    source: "SECONDARY" as const,
    title: "Dubai Marina · Studio with Full Marina View",
    description:
      "Turnkey studio in a well-managed tower, popular with young professionals and investors targeting 7%+ gross yields.",
    area: "Dubai Marina",
    developer: "Emaar Properties",
    type: "Studio",
    bedrooms: 0,
    bathrooms: 1,
    priceAed: 790000,
    sqft: 460,
    status: "AVAILABLE" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200",
    ]),
    featured: false,
  },
  {
    externalId: "CN-DXB-007",
    source: "FEED" as const,
    title: "Downtown Dubai · Burj Vista 3BR Residences",
    description:
      "Spacious family apartment on Boulevard with direct Burj Khalifa views and full hotel-style amenities.",
    area: "Downtown Dubai",
    developer: "Emaar Properties",
    type: "Apartment",
    bedrooms: 3,
    bathrooms: 4,
    priceAed: 4650000,
    sqft: 1960,
    status: "RESERVED" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200",
    ]),
    featured: false,
  },
  {
    externalId: "CN-DXB-008",
    source: "FEED" as const,
    title: "Palm Jumeirah · Palm Beach Towers 2BR",
    description:
      "Waterfront two-bedroom with private beach access and resort-style amenities, delivered fully furnished.",
    area: "Palm Jumeirah",
    developer: "Nakheel",
    type: "Apartment",
    bedrooms: 2,
    bathrooms: 3,
    priceAed: 3400000,
    sqft: 1420,
    status: "AVAILABLE" as const,
    images: JSON.stringify([
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200",
    ]),
    featured: true,
  },
];

async function main() {
  console.log("Seeding Castle & Nest MVP database...");

  const passwordHash = await bcrypt.hash("CastleNest2026!", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@castlenest.ae" },
    update: {},
    create: {
      email: "admin@castlenest.ae",
      name: "Layla Al Mansoori",
      passwordHash,
      role: "ADMIN",
    },
  });
  await prisma.user.upsert({
    where: { email: "agent@castlenest.ae" },
    update: {},
    create: {
      email: "agent@castlenest.ae",
      name: "Omar Rahman",
      passwordHash,
      role: "AGENT",
    },
  });

  for (const p of properties) {
    await prisma.property.upsert({
      where: { externalId: p.externalId },
      update: p,
      create: p,
    });
  }

  const allProps = await prisma.property.findMany({ orderBy: { externalId: "asc" } });
  const byId = (ext: string) => allProps.find((p) => p.externalId === ext)!;

  const leadSeeds = [
    {
      name: "Sophie Laurent",
      email: "sophie.laurent@example.com",
      phone: "+971 50 123 4567",
      channel: "WEB" as const,
      budgetAed: 2500000,
      preferredAreas: JSON.stringify(["Dubai Marina", "Downtown Dubai"]),
      bedrooms: 2,
      intent: "BUY" as const,
      score: 90,
      status: "QUALIFIED" as const,
      assignedToId: admin.id,
    },
    {
      name: "Rajesh Mehta",
      email: "rajesh.mehta@example.com",
      phone: "+971 55 987 6543",
      channel: "WHATSAPP" as const,
      budgetAed: 1200000,
      preferredAreas: JSON.stringify(["Business Bay", "Dubai Marina"]),
      bedrooms: 1,
      intent: "INVEST" as const,
      score: 85,
      status: "VIEWING" as const,
      assignedToId: admin.id,
    },
    {
      name: "Ahmed Al Suwaidi",
      email: "ahmed.suwaidi@example.com",
      phone: "+971 52 445 1122",
      channel: "EMAIL" as const,
      budgetAed: 4000000,
      preferredAreas: JSON.stringify(["Dubai Hills Estate"]),
      bedrooms: 3,
      intent: "BUY" as const,
      score: 95,
      status: "QUALIFIED" as const,
      assignedToId: admin.id,
    },
    {
      name: "Elena Petrova",
      email: "elena.p@example.com",
      phone: "+971 56 778 9900",
      channel: "WEB" as const,
      budgetAed: 3200000,
      preferredAreas: JSON.stringify(["Palm Jumeirah"]),
      bedrooms: 2,
      intent: "INVEST" as const,
      score: 70,
      status: "NEW" as const,
      assignedToId: null,
    },
    {
      name: "Karim Haddad",
      email: null,
      phone: "+971 50 555 0101",
      channel: "WHATSAPP" as const,
      budgetAed: null,
      preferredAreas: JSON.stringify([]),
      bedrooms: null,
      intent: "BUY" as const,
      score: 25,
      status: "NEW" as const,
      assignedToId: null,
    },
  ];

  const leads = [];
  for (const l of leadSeeds) {
    const existing = await prisma.lead.findFirst({ where: { email: l.email ?? "__none__", name: l.name } });
    leads.push(existing ?? (await prisma.lead.create({ data: l })));
  }

  const investors = [
    {
      name: "Gulf Horizon Capital",
      entity: "Gulf Horizon Capital DIFC Ltd",
      region: "UAE / GCC",
      ticketSizeAed: 5000000,
      targetYieldPct: 7.5,
      strategy: "Income-focused prime apartments",
      thesisSummary: "Targets established waterfront and Downtown submarkets with proven rental liquidity and 7%+ gross yields.",
      qualificationScore: 92,
      status: "QUALIFIED",
    },
    {
      name: "Meridian Family Office",
      entity: "Meridian Holdings Pte Ltd",
      region: "Singapore / APAC",
      ticketSizeAed: 10000000,
      targetYieldPct: 5.0,
      strategy: "Capital preservation + trophy assets",
      thesisSummary: "Prefers branded beachfront villas and landmark residences for long-term capital preservation.",
      qualificationScore: 88,
      status: "QUALIFIED",
    },
    {
      name: "Nordic Property Partners",
      entity: "NPP Investments AB",
      region: "Europe",
      ticketSizeAed: 2500000,
      targetYieldPct: 8.0,
      strategy: "High-yield entry-level apartments",
      thesisSummary: "Seeks sub-AED 2M apartments in high-demand rental corridors for yield optimization.",
      qualificationScore: 76,
      status: "REVIEW",
    },
  ];

  const investorRecords = [];
  for (const inv of investors) {
    const existing = await prisma.investorProfile.findFirst({ where: { name: inv.name } });
    investorRecords.push(existing ?? (await prisma.investorProfile.create({ data: inv })));
  }

  // Opportunities
  const oppData = [
    { investorId: investorRecords[0].id, propertyId: byId("CN-DXB-002").id, projectedRoi: 7.8, stage: "PRESENTED" as const, notes: "Strong marina rental demand; projected 7.8% gross yield." },
    { investorId: investorRecords[0].id, propertyId: byId("CN-DXB-004").id, projectedRoi: 8.4, stage: "NEGOTIATION" as const, notes: "Canal-facing 1BR with short-term rental upside." },
    { investorId: investorRecords[1].id, propertyId: byId("CN-DXB-003").id, projectedRoi: 5.2, stage: "IDENTIFIED" as const, notes: "Rare beachfront Palm villa matching trophy mandate." },
    { investorId: investorRecords[2].id, propertyId: byId("CN-DXB-006").id, projectedRoi: 8.6, stage: "PRESENTED" as const, notes: "Turnkey studio, high occupancy historical average." },
  ];
  const existingOpps = await prisma.opportunity.count();
  if (existingOpps === 0) {
    await prisma.opportunity.createMany({ data: oppData });
  }

  // Viewings
  if ((await prisma.viewing.count()) === 0) {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setHours(11, 0, 0, 0);
    await prisma.viewing.createMany({
      data: [
        { leadId: leads[0].id, propertyId: byId("CN-DXB-002").id, scheduledAt: tomorrow, status: "SCHEDULED" },
        { leadId: leads[1].id, propertyId: byId("CN-DXB-004").id, scheduledAt: new Date(tomorrow.getTime() + 3 * 3600 * 1000), status: "SCHEDULED" },
      ],
    });
  }

  // Sample conversations
  if ((await prisma.conversation.count()) === 0) {
    const conv = await prisma.conversation.create({
      data: { leadId: leads[0].id, channel: "WEB", subject: "Dubai Marina 2BR enquiry" },
    });
    await prisma.message.createMany({
      data: [
        { conversationId: conv.id, direction: "INBOUND", body: "Looking for a 2-bedroom in Dubai Marina under AED 2.5M to buy.", aiGenerated: false },
        { conversationId: conv.id, direction: "OUTBOUND", body: "I found Marina Gate · Corner 2BR with Sea View at AED 2,350,000 — a strong match. Shall I coordinate a viewing?", aiGenerated: true },
      ],
    });
  }

  await prisma.auditLog.create({
    data: {
      actor: "system:seed",
      action: "SEED_COMPLETED",
      entityType: "DATABASE",
      payload: JSON.stringify({ properties: properties.length, leads: leadSeeds.length, investors: investors.length }),
    },
  });

  console.log(`Seed complete: ${properties.length} properties, ${leadSeeds.length} leads, ${investors.length} investors, admin@castlenest.ae / CastleNest2026!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
