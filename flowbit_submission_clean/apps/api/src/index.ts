
import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// /stats
app.get("/stats", async (req, res) => {
  const totalSpend = await prisma.invoice.aggregate({ _sum: { totalAmount: true }});
  const totalInvoices = await prisma.invoice.count();
  // documents uploaded placeholder -> count invoices
  const documentsUploaded = totalInvoices;
  const avgInvoice = await prisma.invoice.aggregate({ _avg: { totalAmount: true }});
  res.json({
    totalSpend: totalSpend._sum?.totalAmount || 0,
    totalInvoices,
    documentsUploaded,
    averageInvoiceValue: avgInvoice._avg?.totalAmount || 0
  });
});

// /invoice-trends
app.get("/invoice-trends", async (req, res) => {
  // simple monthly trend for last 12 months
  const rows = await prisma.$queryRaw`
    SELECT date_trunc('month', date) as month,
           count(*) as invoice_count,
           sum(total_amount) as total_spend
    FROM "Invoice"
    GROUP BY month
    ORDER BY month;
  `;
  res.json(rows);
});

// /vendors/top10
app.get("/vendors/top10", async (req, res) => {
  const rows = await prisma.$queryRaw`
    SELECT v.id, v.name, sum(i.total_amount) as spend
    FROM "Vendor" v
    JOIN "Invoice" i ON i.vendor_id = v.id
    GROUP BY v.id, v.name
    ORDER BY spend DESC
    LIMIT 10;
  `;
  res.json(rows);
});

// /category-spend (note: categories assumed to be in line items description)
app.get("/category-spend", async (req, res) => {
  // Placeholder grouping by description word
  const rows = await prisma.$queryRaw`
    SELECT li.description, sum(li.total) as spend
    FROM "LineItem" li
    GROUP BY li.description
    ORDER BY spend DESC
    LIMIT 10;
  `;
  res.json(rows);
});

// /cash-outflow
app.get("/cash-outflow", async (req, res) => {
  const rows = await prisma.$queryRaw`
    SELECT date_trunc('day', due_date) as day, sum(total_amount) as outflow
    FROM "Invoice"
    WHERE due_date IS NOT NULL
    GROUP BY day
    ORDER BY day;
  `;
  res.json(rows);
});

// /invoices
app.get("/invoices", async (req, res) => {
  const { q, limit = '50', offset = '0' } = req.query as any;
  let where = {};
  // Very simple search implementation
  const invoices = await prisma.invoice.findMany({
    take: parseInt(limit),
    skip: parseInt(offset),
    include: {
      vendor: true
    },
    orderBy: { date: "desc" }
  });
  res.json(invoices);
});

// /chat-with-data -> proxy to Vanna service
import fetch from "node-fetch";

app.post("/chat-with-data", async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: "query required" });

  const vannaUrl = process.env.VANNA_API_BASE_URL || "http://localhost:8000";
  try {
    const r = await fetch(`${vannaUrl}/parse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.VANNA_API_KEY || ""}` },
      body: JSON.stringify({ query })
    });
    const data = await r.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Vanna service error", detail: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on ${PORT}`);
});
