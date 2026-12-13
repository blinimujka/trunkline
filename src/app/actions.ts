"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sendWhatsApp, templates, getProviderStatus } from "@/lib/whatsapp";

// ---------- WhatsApp notification helper (used by shipment actions) ----------

/**
 * Send a WhatsApp notification to the driver of a shipment, if a driver with
 * a phone number is on it. Swallows errors — a messaging failure must never
 * break the main shipment-write flow.
 */
async function notifyShipmentDriver(
  shipmentId: string,
  kind: "assigned" | "inTransit" | "atRisk" | "delayed" | "delivered"
) {
  try {
    const s = await db.shipment.findUnique({
      where: { id: shipmentId },
      include: { truck: { include: { driver: true } } },
    });
    if (!s) return;

    const driver = s.truck?.driver;
    if (!driver?.phone) return;

    const data = { code: s.code, origin: s.origin, destination: s.destination, pickupAt: s.pickupAt, etaAt: s.etaAt };
    const body = templates[kind](driver.name.split(" ")[0], data);

    await sendWhatsApp({ to: driver.phone, body, employeeId: driver.id });
    revalidatePath("/"); // so the dashboard's Notify feed refreshes
  } catch {
    // never crash the server action over a notification failure
  }
}

/** Public action for the Settings page — send a test WhatsApp to any number. */
export async function sendTestWhatsApp(formData: FormData): Promise<{ ok: boolean; message: string; mode: string }> {
  const to = String(formData.get("to") ?? "").trim();
  if (!to) return { ok: false, message: "Phone number is required", mode: "none" };

  const res = await sendWhatsApp({ to, body: templates.test(), logPrefix: "Test" });
  revalidatePath("/settings/notifications");
  revalidatePath("/");
  if (res.ok) {
    return {
      ok: true,
      mode: res.mode,
      message:
        res.mode === "twilio"
          ? `Message sent via Twilio (SID ${res.sid}).`
          : "Dry-run — no Twilio credentials set. Message was logged but not actually sent to WhatsApp.",
    };
  }
  return { ok: false, mode: res.mode, message: res.error ?? "Send failed" };
}

export async function getWhatsAppStatus() {
  return getProviderStatus();
}

// ---------- carriers (third-party transportation) ----------

const CARRIER_STATUSES = ["APPROVED", "PENDING", "SUSPENDED"] as const;

function readCarrierForm(formData: FormData) {
  const str = (k: string) => String(formData.get(k) ?? "").trim();
  const name = str("name");
  if (!name) throw new Error("Carrier name is required");

  const status = str("status") as (typeof CARRIER_STATUSES)[number];
  if (!CARRIER_STATUSES.includes(status)) throw new Error("Invalid carrier status");

  const ratingN = parseInt(str("rating"), 10);
  const rating = Number.isFinite(ratingN) ? Math.max(1, Math.min(5, ratingN)) : 5;

  const insuranceExpiryStr = str("insuranceExpiry");

  return {
    name,
    contactName: str("contactName") || null,
    phone: str("phone") || null,
    email: str("email") || null,
    mcNumber: str("mcNumber") || null,
    dotNumber: str("dotNumber") || null,
    equipmentType: str("equipmentType") || null,
    insurancePolicy: str("insurancePolicy") || null,
    insuranceExpiry: insuranceExpiryStr ? new Date(insuranceExpiryStr) : null,
    serviceArea: str("serviceArea") || null,
    rating,
    status,
  };
}

export async function createCarrier(formData: FormData) {
  await db.carrier.create({ data: readCarrierForm(formData) });
  revalidatePath("/transportation");
  redirect("/transportation?tab=carriers");
}

export async function updateCarrier(id: string, formData: FormData) {
  await db.carrier.update({ where: { id }, data: readCarrierForm(formData) });
  revalidatePath("/transportation");
  redirect("/transportation?tab=carriers");
}

export async function deleteCarrier(id: string) {
  // Unlink from shipments first so FK doesn't block
  await db.shipment.updateMany({ where: { carrierId: id }, data: { carrierId: null } });
  await db.carrier.delete({ where: { id } });
  revalidatePath("/transportation");
  redirect("/transportation?tab=carriers");
}

// ---------- shipment documents ----------

export async function uploadShipmentDoc(shipmentId: string, formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) throw new Error("No file provided");
  if (file.size > 20 * 1024 * 1024) throw new Error("File exceeds 20 MB limit");

  const buffer = Buffer.from(await file.arrayBuffer());
  await db.shipmentDocument.create({
    data: {
      shipmentId,
      name: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      data: buffer,
    },
  });
  revalidatePath(`/shipments/${shipmentId}`);
}

export async function deleteShipmentDoc(docId: string, shipmentId: string) {
  await db.shipmentDocument.delete({ where: { id: docId } });
  revalidatePath(`/shipments/${shipmentId}`);
}

// ---------- shipment comments ----------

export async function addShipmentComment(shipmentId: string, body: string) {
  const trimmed = body.trim();
  if (!trimmed) return;
  await db.shipmentComment.create({ data: { shipmentId, body: trimmed } });
  revalidatePath(`/shipments/${shipmentId}`);
}

export async function deleteShipmentComment(commentId: string, shipmentId: string) {
  await db.shipmentComment.delete({ where: { id: commentId } });
  revalidatePath(`/shipments/${shipmentId}`);
}

function nextShipmentCode() {
  const n = 3000 + Math.floor(Math.random() * 900);
  return `SHP-${n}`;
}

/** Parse the combined transport selector value ("truck:xyz" or "carrier:xyz"). */
function parseTransport(raw: string): { truckId?: string; carrierId?: string } {
  if (!raw) return {};
  const [kind, id] = raw.split(":");
  if (!id) return {};
  if (kind === "truck") return { truckId: id };
  if (kind === "carrier") return { carrierId: id };
  return {};
}

export async function createShipment(formData: FormData) {
  const customerId = String(formData.get("customerId") || "");
  const origin = String(formData.get("origin") || "");
  const destination = String(formData.get("destination") || "");
  const transport = parseTransport(String(formData.get("transport") || ""));
  const pickupAt = String(formData.get("pickupAt") || "");
  const priceRaw = parseFloat(String(formData.get("price") || "0"));
  const priceCents = Number.isFinite(priceRaw) && priceRaw > 0 ? Math.round(priceRaw * 100) : 0;
  const notes = String(formData.get("notes") || "").trim() || null;

  if (!customerId || !origin || !destination || !pickupAt) {
    throw new Error("Missing required shipment fields");
  }

  const contract = await db.contract.findFirst({ where: { customerId }, orderBy: { createdAt: "desc" } });

  const shipment = await db.shipment.create({
    data: {
      code: nextShipmentCode(),
      customerId,
      contractId: contract?.id,
      truckId: transport.truckId,
      carrierId: transport.carrierId,
      origin,
      destination,
      status: "SCHEDULED",
      pickupAt: new Date(pickupAt),
      progress: 0,
      priceCents,
      notes,
      events: {
        create: [
          { label: "Pickup scheduled", occurredAt: new Date(pickupAt), done: false, sortOrder: 0 },
          { label: "Departed facility", occurredAt: null, done: false, sortOrder: 1 },
          { label: "Delivered", occurredAt: null, done: false, sortOrder: 2 },
        ],
      },
    },
  });

  // Notify assigned driver (if a company truck with a driver was selected)
  if (shipment.truckId) {
    await notifyShipmentDriver(shipment.id, "assigned");
  }

  revalidatePath("/shipments");
  revalidatePath("/");
  redirect(`/shipments/${shipment.id}`);
}

export async function sendMessage(employeeId: string | undefined, text: string) {
  const trimmed = text.trim();
  if (!trimmed) return;

  await db.message.create({ data: { employeeId: employeeId || undefined, text: trimmed, auto: false } });
  revalidatePath("/");
}

const CUSTOMER_STATUSES = ["ACTIVE", "RENEWAL_DUE", "INACTIVE"] as const;
type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

function readCustomerForm(formData: FormData) {
  const str = (k: string) => String(formData.get(k) ?? "").trim();
  const name = str("name");
  if (!name) throw new Error("Customer name is required");

  const status = str("status") as CustomerStatus;
  if (!CUSTOMER_STATUSES.includes(status)) throw new Error("Invalid customer status");

  const since = str("since");
  return {
    name,
    contactName: str("contactName") || null,
    phone: str("phone") || null,
    email: str("email") || null,
    status,
    since: since ? parseFormDate(since) : null,
  };
}

export async function createCustomer(formData: FormData) {
  await db.customer.create({ data: readCustomerForm(formData) });
  revalidatePath("/customers");
  redirect("/customers");
}

export async function updateCustomer(id: string, formData: FormData) {
  await db.customer.update({ where: { id }, data: readCustomerForm(formData) });
  revalidatePath("/customers");
  redirect("/customers");
}

export async function deleteCustomer(id: string) {
  const customer = await db.customer.findUnique({
    where: { id },
    include: { _count: { select: { shipments: true, contracts: true } } },
  });
  if (!customer) throw new Error("Customer not found");
  if (customer._count.shipments > 0 || customer._count.contracts > 0) {
    throw new Error("Cannot delete a customer that has shipments or contracts");
  }

  await db.customer.delete({ where: { id } });
  revalidatePath("/customers");
  redirect("/customers");
}

// ---------- shared form helpers ----------

function formReader(formData: FormData) {
  const str = (k: string) => String(formData.get(k) ?? "").trim();
  return {
    str,
    optStr: (k: string) => str(k) || null,
    optDate: (k: string) => (str(k) ? parseFormDate(str(k)) : null),
    int: (k: string, fallback = 0) => {
      const n = parseInt(str(k), 10);
      return Number.isFinite(n) ? n : fallback;
    },
    oneOf: <T extends string>(k: string, allowed: readonly T[]) => {
      const v = str(k) as T;
      if (!allowed.includes(v)) throw new Error(`Invalid value for ${k}`);
      return v;
    },
  };
}

function isUniqueViolation(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002";
}

// ---------- shipments ----------

const SHIPMENT_STATUSES = ["SCHEDULED", "TRANSIT", "RISK", "DELAYED", "DELIVERED", "CANCELLED"] as const;

export async function updateShipment(id: string, formData: FormData) {
  const f = formReader(formData);
  const customerId = f.str("customerId");
  const origin = f.str("origin");
  const destination = f.str("destination");
  const pickupAt = f.optDate("pickupAt");
  if (!customerId || !origin || !destination || !pickupAt) throw new Error("Missing required shipment fields");

  const status = f.oneOf("status", SHIPMENT_STATUSES);
  const existing = await db.shipment.findUnique({ where: { id } });
  if (!existing) throw new Error("Shipment not found");

  const priceRaw = parseFloat(f.str("price") || "0");
  const priceCents = Number.isFinite(priceRaw) && priceRaw > 0 ? Math.round(priceRaw * 100) : 0;

  const transport = parseTransport(f.str("transport"));
  const notes = f.str("notes").trim() || null;

  const delivered = status === "DELIVERED";
  await db.shipment.update({
    where: { id },
    data: {
      customerId,
      origin,
      destination,
      truckId: transport.truckId ?? null,
      carrierId: transport.carrierId ?? null,
      status,
      pickupAt,
      etaAt: f.optDate("etaAt"),
      deliveredAt: delivered ? (existing.deliveredAt ?? new Date()) : null,
      progress: delivered ? 100 : existing.progress,
      priceCents,
      notes,
    },
  });

  // ──────────── WhatsApp auto-notifications ────────────
  // Newly assigned to a company truck (either first assignment or truck changed)
  const newlyAssignedTruck =
    transport.truckId && transport.truckId !== existing.truckId;
  if (newlyAssignedTruck) {
    await notifyShipmentDriver(id, "assigned");
  }

  // Status changed — notify on the key transitions
  if (status !== existing.status) {
    const map = {
      TRANSIT: "inTransit",
      RISK: "atRisk",
      DELAYED: "delayed",
      DELIVERED: "delivered",
    } as const;
    const kind = map[status as keyof typeof map];
    if (kind) await notifyShipmentDriver(id, kind);
  }

  revalidatePath("/shipments");
  revalidatePath(`/shipments/${id}`);
  revalidatePath("/");
  redirect(`/shipments/${id}`);
}

export async function deleteShipment(id: string) {
  // ShipmentEvents cascade.
  await db.shipment.delete({ where: { id } });
  revalidatePath("/shipments");
  revalidatePath("/");
  redirect("/shipments");
}

// ---------- trucks ----------

const TRUCK_STATUSES = ["ACTIVE", "IDLE", "MAINTENANCE", "OFFLINE"] as const;

export async function updateTruck(id: string, formData: FormData) {
  const f = formReader(formData);
  const plate = f.str("plate").toUpperCase();
  const model = f.str("model");
  if (!plate || !model) throw new Error("Plate and model are required");

  try {
    await db.truck.update({
      where: { id },
      data: {
        plate,
        model,
        status: f.oneOf("status", TRUCK_STATUSES),
        location: f.optStr("location"),
        driverId: f.optStr("driverId"),
        miles: Math.max(0, f.int("miles")),
        fuelPct: Math.min(100, Math.max(0, f.int("fuelPct", 100))),
        capacityMaxLb: Math.max(0, f.int("capacityMaxLb", 8000)),
        lastServiceAt: f.optDate("lastServiceAt"),
      },
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new Error(`Another truck already uses plate ${plate}`);
    throw e;
  }

  revalidatePath("/trucks");
  revalidatePath("/");
  redirect("/trucks");
}

export async function deleteTruck(id: string) {
  // Keep shipment history: unassign the truck rather than deleting shipments. Positions cascade.
  await db.$transaction([
    db.shipment.updateMany({ where: { truckId: id }, data: { truckId: null } }),
    db.truck.delete({ where: { id } }),
  ]);
  revalidatePath("/trucks");
  revalidatePath("/shipments");
  revalidatePath("/");
  redirect("/trucks");
}

// ---------- employees ----------

const EMPLOYEE_STATUSES = ["ACTIVE", "ON_LEAVE"] as const;

export async function updateEmployee(id: string, formData: FormData) {
  const f = formReader(formData);
  const name = f.str("name");
  const role = f.str("role");
  if (!name || !role) throw new Error("Name and role are required");

  await db.employee.update({
    where: { id },
    data: {
      name,
      role,
      phone: f.optStr("phone"),
      email: f.optStr("email"),
      status: f.oneOf("status", EMPLOYEE_STATUSES),
    },
  });

  revalidatePath("/employees");
  revalidatePath("/trucks");
  redirect("/employees");
}

export async function deleteEmployee(id: string) {
  // Unassign from trucks and detach messages instead of deleting them.
  await db.$transaction([
    db.truck.updateMany({ where: { driverId: id }, data: { driverId: null } }),
    db.message.updateMany({ where: { employeeId: id }, data: { employeeId: null } }),
    db.employee.delete({ where: { id } }),
  ]);
  revalidatePath("/employees");
  revalidatePath("/trucks");
  revalidatePath("/");
  redirect("/employees");
}

/** Date-only input values ("YYYY-MM-DD") parse as UTC midnight; treat them as local midnight instead. */
function parseFormDate(v: string) {
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T00:00` : v);
}
