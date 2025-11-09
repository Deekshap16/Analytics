
import { PrismaClient } from "@prisma/client";
import fs from "fs";
const prisma = new PrismaClient();

async function main() {
  const path = __dirname + "/../data/Analytics_Test_Data.json";
  let raw;
  try {
    raw = fs.readFileSync(path, "utf-8");
  } catch (e) {
    console.error("Place your Analytics_Test_Data.json at prisma/../data/Analytics_Test_Data.json (project root /data)");
    process.exit(1);
  }
  const json = JSON.parse(raw);
  // Expecting an array of invoices
  for (const inv of json.invoices || json) {
    const vendor = await prisma.vendor.upsert({
      where: { name: inv.vendor?.name || "Unknown Vendor" },
      update: {},
      create: { name: inv.vendor?.name || "Unknown Vendor", country: inv.vendor?.country || null }
    });
    const customer = inv.customer ? await prisma.customer.upsert({
      where: { name: inv.customer.name },
      update: {},
      create: { name: inv.customer.name, email: inv.customer.email || null }
    }) : undefined;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: inv.invoice_number || inv.id || `inv-${Math.random().toString(36).slice(2,8)}`,
        vendorId: vendor.id,
        customerId: customer?.id,
        date: new Date(inv.date || inv.invoice_date || Date.now()),
        dueDate: inv.due_date ? new Date(inv.due_date) : null,
        status: inv.status || "unknown",
        currency: inv.currency || "INR",
        totalAmount: parseFloat(inv.total_amount || inv.total || 0)
      }
    });

    if (inv.line_items) {
      for (const li of inv.line_items) {
        await prisma.lineItem.create({
          data: {
            invoiceId: invoice.id,
            description: li.description || "item",
            quantity: parseFloat(li.quantity || 1),
            unitPrice: parseFloat(li.unit_price || li.price || 0),
            total: parseFloat(li.total || (li.quantity || 1) * (li.unit_price || 0))
          }
        });
      }
    }

    if (inv.payments) {
      for (const p of inv.payments) {
        await prisma.payment.create({
          data: {
            invoiceId: invoice.id,
            paidAt: new Date(p.paid_at || p.date || Date.now()),
            amount: parseFloat(p.amount || 0),
            method: p.method || null
          }
        });
      }
    }
  }

  console.log("Seeding complete");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
