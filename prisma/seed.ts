import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var ${name} (set it before running the seed script)`);
  return value;
}

async function main() {
  const adminPassword = requireEnv("SEED_ADMIN_PASSWORD");
  const dispatcherPassword = requireEnv("SEED_DISPATCHER_PASSWORD");

  await prisma.message.deleteMany();
  await prisma.shipmentEvent.deleteMany();
  await prisma.truckPosition.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.truck.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.carrier.deleteMany();
  await prisma.user.deleteMany();

  // ---------- Users (login accounts) ----------
  await prisma.user.createMany({
    data: [
      { username: "admin", passwordHash: await bcrypt.hash(adminPassword, 10), name: "Blini Mujka", role: "ADMIN" },
      { username: "dispatcher", passwordHash: await bcrypt.hash(dispatcherPassword, 10), name: "Priya Nair", role: "DISPATCHER" },
    ],
  });

  // ---------- Third-party carriers ----------
  await prisma.carrier.createMany({
    data: [
      {
        name: "Balkan Express Transport",
        contactName: "Agron Krasniqi",
        phone: "+383 44 555 102",
        email: "dispatch@balkanexpress.com",
        mcNumber: "MC-884421",
        dotNumber: "3321984",
        equipmentType: "Refrigerated",
        insurancePolicy: "POL-BE-2024-998",
        insuranceExpiry: new Date("2027-04-15"),
        serviceArea: "Kosovo, Albania, North Macedonia → EU",
        rating: 5,
        status: "APPROVED",
      },
      {
        name: "Rhein Freight GmbH",
        contactName: "Klaus Müller",
        phone: "+49 30 2255 7788",
        email: "ops@rhein-freight.de",
        mcNumber: "MC-991143",
        dotNumber: "4455112",
        equipmentType: "Dry Van",
        insurancePolicy: "POL-RF-55221",
        insuranceExpiry: new Date("2026-12-01"),
        serviceArea: "Germany, Austria, Netherlands",
        rating: 4,
        status: "APPROVED",
      },
      {
        name: "Adriatic Haulers",
        contactName: "Marko Petrović",
        phone: "+385 1 455 2266",
        email: "info@adriatichaul.com",
        mcNumber: "MC-772331",
        dotNumber: "3098221",
        equipmentType: "Flatbed",
        insurancePolicy: "POL-AH-77-991",
        insuranceExpiry: new Date("2026-02-28"),
        serviceArea: "Croatia, Slovenia, Italy",
        rating: 4,
        status: "APPROVED",
      },
      {
        name: "Prairie Line Logistics",
        contactName: "Megan Baker",
        phone: "(913) 555-0184",
        email: "dispatch@prairieline.us",
        mcNumber: "MC-556221",
        dotNumber: "2219847",
        equipmentType: "Mixed",
        insurancePolicy: "POL-PL-1122",
        insuranceExpiry: new Date("2027-07-15"),
        serviceArea: "Midwest US",
        rating: 3,
        status: "PENDING",
      },
    ],
  });

  const employees = await Promise.all(
    [
      { name: "Marcus Webb", role: "Driver", phone: "(303) 555-0142", email: "marcus.webb@trunkline.io" },
      { name: "Alina Reyes", role: "Driver", phone: "(214) 555-0198", email: "alina.reyes@trunkline.io" },
      { name: "Josh Tanaka", role: "Driver", phone: "(312) 555-0176", email: "josh.tanaka@trunkline.io" },
      { name: "Dana Pruitt", role: "Driver", phone: "(404) 555-0133", email: "dana.pruitt@trunkline.io" },
      { name: "Sam Okafor", role: "Driver", phone: "(614) 555-0154", email: "sam.okafor@trunkline.io" },
      { name: "Rae Logan", role: "Dispatcher", phone: "(720) 555-0110", email: "rae.logan@trunkline.io" },
      { name: "Priya Nair", role: "Dispatcher", phone: "(720) 555-0121", email: "priya.nair@trunkline.io" },
      { name: "Theo Grant", role: "Mechanic", phone: "(901) 555-0188", email: "theo.grant@trunkline.io" },
      { name: "Vic Albrecht", role: "Mechanic", phone: "(317) 555-0119", email: "vic.albrecht@trunkline.io", status: "ON_LEAVE" as const },
      { name: "Carla Diaz", role: "Ops Manager", phone: "(303) 555-0101", email: "carla.diaz@trunkline.io" },
    ].map((e) => prisma.employee.create({ data: e }))
  );
  const emp = Object.fromEntries(employees.map((e) => [e.name, e]));

  const trucks = await Promise.all(
    [
      { plate: "CO-4471", model: "Freightliner Cascadia", status: "ACTIVE" as const, location: "I-70, nr Kansas City", miles: 184220, lastServiceAt: new Date("2026-10-02"), fuelPct: 64, capacityUsedLb: 6600, capacityMaxLb: 8000, driverId: emp["Marcus Webb"].id },
      { plate: "TX-8832", model: "Kenworth T680", status: "ACTIVE" as const, location: "I-35, nr Dallas", miles: 96410, lastServiceAt: new Date("2026-10-18"), fuelPct: 41, capacityUsedLb: 7200, capacityMaxLb: 9000, driverId: emp["Alina Reyes"].id },
      { plate: "IL-1190", model: "Peterbilt 579", status: "ACTIVE" as const, location: "I-55, nr Chicago", miles: 211080, lastServiceAt: new Date("2026-09-29"), fuelPct: 78, capacityUsedLb: 5100, capacityMaxLb: 8500, driverId: emp["Josh Tanaka"].id },
      { plate: "GA-5523", model: "Volvo VNL", status: "ACTIVE" as const, location: "I-40, nr Memphis", miles: 145300, lastServiceAt: new Date("2026-10-21"), fuelPct: 33, capacityUsedLb: 8100, capacityMaxLb: 8800, driverId: emp["Dana Pruitt"].id },
      { plate: "OH-3302", model: "Freightliner Cascadia", status: "ACTIVE" as const, location: "I-70, nr Columbus", miles: 67900, lastServiceAt: new Date("2026-11-01"), fuelPct: 88, capacityUsedLb: 3900, capacityMaxLb: 8000, driverId: emp["Sam Okafor"].id },
      { plate: "AZ-9015", model: "Kenworth T680", status: "IDLE" as const, location: "Phoenix yard", miles: 132400, lastServiceAt: new Date("2026-10-10"), fuelPct: 95, capacityUsedLb: 0, capacityMaxLb: 8200 },
      { plate: "MO-2240", model: "Peterbilt 579", status: "IDLE" as const, location: "Kansas City yard", miles: 88750, lastServiceAt: new Date("2026-10-28"), fuelPct: 70, capacityUsedLb: 0, capacityMaxLb: 8500 },
      { plate: "TN-6671", model: "Volvo VNL", status: "MAINTENANCE" as const, location: "Memphis depot bay 2", miles: 198600, lastServiceAt: new Date("2026-11-06"), fuelPct: 22, capacityUsedLb: 0, capacityMaxLb: 8800 },
      { plate: "IN-4418", model: "Freightliner Cascadia", status: "MAINTENANCE" as const, location: "Indianapolis depot", miles: 176200, lastServiceAt: new Date("2026-11-05"), fuelPct: 18, capacityUsedLb: 0, capacityMaxLb: 8000 },
      { plate: "NM-7703", model: "Kenworth T680", status: "OFFLINE" as const, location: "Albuquerque yard", miles: 224900, lastServiceAt: new Date("2026-09-02"), fuelPct: 5, capacityUsedLb: 0, capacityMaxLb: 9000 },
    ].map((t) => prisma.truck.create({ data: t }))
  );
  const truck = Object.fromEntries(trucks.map((t) => [t.plate, t]));

  const customers = await Promise.all(
    [
      { name: "Meridian Foods", contactName: "Elena Cho", phone: "(312) 555-0110", email: "elena.cho@meridianfoods.com", since: new Date("2022-01-01") },
      { name: "Palisade Freight Co.", contactName: "Wyatt Combs", phone: "(214) 555-0187", email: "wyatt@palisadefreight.com", since: new Date("2023-01-01") },
      { name: "Columbus Steel Supply", contactName: "Nia Brooks", phone: "(614) 555-0144", email: "nia.brooks@colsteel.com", since: new Date("2021-01-01"), status: "RENEWAL_DUE" as const },
      { name: "Harvest Grain Exports", contactName: "Felix Okoro", phone: "(901) 555-0199", email: "felix@harvestgrain.com", since: new Date("2024-01-01") },
      { name: "Northline Apparel", contactName: "Grace Lindqvist", phone: "(602) 555-0132", email: "grace.l@northlineapparel.com", since: new Date("2025-01-01"), status: "RENEWAL_DUE" as const },
      { name: "Summit Hardware Group", contactName: "Devon Marsh", phone: "(303) 555-0167", email: "devon@summithardware.com", since: new Date("2020-01-01"), status: "INACTIVE" as const },
    ].map((c) => prisma.customer.create({ data: c }))
  );
  const cust = Object.fromEntries(customers.map((c) => [c.name, c]));

  const contracts = await Promise.all(
    [
      { customerId: cust["Meridian Foods"].id, lane: "Denver ↔ Chicago", rate: "$3.15/mi", startDate: new Date("2026-01-01"), endDate: new Date("2026-12-31") },
      { customerId: cust["Palisade Freight Co."].id, lane: "Dallas ↔ Memphis", rate: "$2.95/mi", startDate: new Date("2026-03-01"), endDate: new Date("2027-02-28") },
      { customerId: cust["Columbus Steel Supply"].id, lane: "Chicago ↔ Columbus", rate: "Flat $2,400/load", startDate: new Date("2026-06-01"), endDate: new Date("2026-11-30"), status: "EXPIRING" as const },
      { customerId: cust["Harvest Grain Exports"].id, lane: "Memphis ↔ Atlanta", rate: "$2.80/mi", startDate: new Date("2026-08-01"), endDate: new Date("2027-07-31") },
      { customerId: cust["Northline Apparel"].id, lane: "Phoenix ↔ Dallas", rate: "$3.05/mi", startDate: new Date("2025-10-01"), endDate: new Date("2026-10-01"), status: "EXPIRING" as const },
      { customerId: cust["Summit Hardware Group"].id, lane: "Denver ↔ Phoenix", rate: "$2.70/mi", startDate: new Date("2025-01-01"), endDate: new Date("2025-12-31"), status: "COMPLETED" as const },
    ].map((c) => prisma.contract.create({ data: c }))
  );
  const contract = Object.fromEntries(contracts.map((c) => [c.customerId, c]));

  type EventSeed = { label: string; occurredAt: Date | null; done: boolean };
  const shipmentSeeds: {
    code: string;
    customer: string;
    truck?: string;
    origin: string;
    destination: string;
    status: "SCHEDULED" | "TRANSIT" | "RISK" | "DELAYED" | "DELIVERED" | "CANCELLED";
    pickupAt: Date;
    etaAt: Date | null;
    deliveredAt?: Date;
    progress: number;
    priceCents: number;
    events: EventSeed[];
  }[] = [
    { code: "SHP-3182", customer: "Meridian Foods", truck: "CO-4471", origin: "Denver, CO", destination: "Kansas City, MO", status: "TRANSIT", pickupAt: new Date("2026-11-06T14:00:00"), etaAt: new Date("2026-11-07T19:30:00"), progress: 62, priceCents: 141750, events: [
      { label: "Pickup confirmed", occurredAt: new Date("2026-11-06T14:10:00"), done: true },
      { label: "Departed Denver facility", occurredAt: new Date("2026-11-06T15:40:00"), done: true },
      { label: "Crossed KS state line", occurredAt: new Date("2026-11-07T09:05:00"), done: true },
      { label: "En route to Kansas City", occurredAt: null, done: false },
      { label: "Delivered", occurredAt: null, done: false },
    ] },
    { code: "SHP-3179", customer: "Palisade Freight Co.", truck: "TX-8832", origin: "Dallas, TX", destination: "Memphis, TN", status: "RISK", pickupAt: new Date("2026-11-06T08:00:00"), etaAt: new Date("2026-11-07T22:00:00"), progress: 71, priceCents: 132750, events: [
      { label: "Pickup confirmed", occurredAt: new Date("2026-11-06T08:05:00"), done: true },
      { label: "Departed Dallas facility", occurredAt: new Date("2026-11-06T09:15:00"), done: true },
      { label: "Weather delay flagged — I-30", occurredAt: new Date("2026-11-07T11:00:00"), done: true },
      { label: "En route to Memphis", occurredAt: null, done: false },
      { label: "Delivered", occurredAt: null, done: false },
    ] },
    { code: "SHP-3175", customer: "Columbus Steel Supply", truck: "IL-1190", origin: "Chicago, IL", destination: "Columbus, OH", status: "TRANSIT", pickupAt: new Date("2026-11-07T06:00:00"), etaAt: new Date("2026-11-08T02:15:00"), progress: 38, priceCents: 240000, events: [
      { label: "Pickup confirmed", occurredAt: new Date("2026-11-07T06:10:00"), done: true },
      { label: "Departed Chicago facility", occurredAt: new Date("2026-11-07T07:00:00"), done: true },
      { label: "En route to Columbus", occurredAt: null, done: false },
      { label: "Delivered", occurredAt: null, done: false },
    ] },
    { code: "SHP-3171", customer: "Harvest Grain Exports", truck: "GA-5523", origin: "Memphis, TN", destination: "Atlanta, GA", status: "DELAYED", pickupAt: new Date("2026-11-06T12:00:00"), etaAt: new Date("2026-11-08T06:00:00"), progress: 55, priceCents: 112000, events: [
      { label: "Pickup confirmed", occurredAt: new Date("2026-11-06T12:20:00"), done: true },
      { label: "Departed Memphis facility", occurredAt: new Date("2026-11-06T13:30:00"), done: true },
      { label: "Mechanical delay — roadside check", occurredAt: new Date("2026-11-07T07:45:00"), done: true },
      { label: "Resumed route", occurredAt: null, done: false },
      { label: "Delivered", occurredAt: null, done: false },
    ] },
    { code: "SHP-3168", customer: "Northline Apparel", truck: "AZ-9015", origin: "Phoenix, AZ", destination: "Dallas, TX", status: "SCHEDULED", pickupAt: new Date("2026-11-09T09:00:00"), etaAt: new Date("2026-11-10T20:00:00"), progress: 0, priceCents: 326500, events: [
      { label: "Pickup scheduled", occurredAt: new Date("2026-11-09T09:00:00"), done: false },
      { label: "Departed Phoenix facility", occurredAt: null, done: false },
      { label: "Delivered", occurredAt: null, done: false },
    ] },
    { code: "SHP-3166", customer: "Meridian Foods", truck: "MO-2240", origin: "Kansas City, MO", destination: "Chicago, IL", status: "SCHEDULED", pickupAt: new Date("2026-11-10T07:00:00"), etaAt: new Date("2026-11-11T15:00:00"), progress: 0, priceCents: 157500, events: [
      { label: "Pickup scheduled", occurredAt: new Date("2026-11-10T07:00:00"), done: false },
      { label: "Departed Kansas City facility", occurredAt: null, done: false },
      { label: "Delivered", occurredAt: null, done: false },
    ] },
    { code: "SHP-3160", customer: "Palisade Freight Co.", truck: "CO-4471", origin: "Denver, CO", destination: "Phoenix, AZ", status: "DELIVERED", pickupAt: new Date("2026-11-03T07:30:00"), etaAt: new Date("2026-11-04T18:00:00"), deliveredAt: new Date("2026-11-04T17:45:00"), progress: 100, priceCents: 177000, events: [
      { label: "Pickup confirmed", occurredAt: new Date("2026-11-03T07:40:00"), done: true },
      { label: "Departed Denver facility", occurredAt: new Date("2026-11-03T08:30:00"), done: true },
      { label: "En route", occurredAt: new Date("2026-11-03T20:00:00"), done: true },
      { label: "Delivered to consignee", occurredAt: new Date("2026-11-04T17:45:00"), done: true },
    ] },
    { code: "SHP-3155", customer: "Columbus Steel Supply", truck: "IL-1190", origin: "Columbus, OH", destination: "Chicago, IL", status: "DELIVERED", pickupAt: new Date("2026-11-02T05:00:00"), etaAt: new Date("2026-11-03T01:00:00"), deliveredAt: new Date("2026-11-03T00:40:00"), progress: 100, priceCents: 240000, events: [
      { label: "Pickup confirmed", occurredAt: new Date("2026-11-02T05:10:00"), done: true },
      { label: "Departed Columbus facility", occurredAt: new Date("2026-11-02T06:00:00"), done: true },
      { label: "Delivered to consignee", occurredAt: new Date("2026-11-03T00:40:00"), done: true },
    ] },
    { code: "SHP-3149", customer: "Harvest Grain Exports", truck: "TN-6671", origin: "Atlanta, GA", destination: "Memphis, TN", status: "CANCELLED", pickupAt: new Date("2026-11-05T10:00:00"), etaAt: null, progress: 0, priceCents: 0, events: [
      { label: "Pickup scheduled", occurredAt: new Date("2026-11-05T10:00:00"), done: false },
      { label: "Cancelled by customer", occurredAt: new Date("2026-11-04T16:20:00"), done: true },
    ] },
  ];

  for (const s of shipmentSeeds) {
    const customerId = cust[s.customer].id;
    await prisma.shipment.create({
      data: {
        code: s.code,
        customerId,
        contractId: contract[customerId]?.id,
        truckId: s.truck ? truck[s.truck].id : undefined,
        origin: s.origin,
        destination: s.destination,
        status: s.status,
        pickupAt: s.pickupAt,
        etaAt: s.etaAt,
        deliveredAt: s.deliveredAt,
        progress: s.progress,
        priceCents: s.priceCents,
        events: {
          create: s.events.map((e, i) => ({ label: e.label, occurredAt: e.occurredAt, done: e.done, sortOrder: i })),
        },
      },
    });
  }

  await prisma.message.createMany({
    data: [
      { employeeId: emp["Alina Reyes"].id, text: 'SHP-3179 risk alert auto-sent: "Weather delay reported, revised ETA 10 PM."', auto: true },
      { employeeId: emp["Dana Pruitt"].id, text: 'Confirm roadside check completed, resume when safe.', auto: false },
    ],
  });

  console.log(`Seeded ${employees.length} employees, ${trucks.length} trucks, ${customers.length} customers, ${contracts.length} contracts, ${shipmentSeeds.length} shipments.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
