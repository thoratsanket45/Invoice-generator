# Dwarka Enterprises - GST Invoice Generator

A complete GST tax invoice billing system for **Dwarka Enterprises** hardware shop.

## Features

- **Dashboard** — Total invoices, total sales, monthly revenue, recent invoices, search, add invoice
- **Company Details** — Logo, GSTIN, bank details (auto-filled on every PDF)
- **Customer Management** — Add, edit, delete, search customers
- **Invoice Generation** — Auto invoice number, dates, place of supply, reverse charge
- **GST Product Table** — Sr No, Product, Qty, Price, Tax %, CGST, SGST, Tax Amount, Total
- **Automatic GST** — CGST/SGST split (50/50), subtotal, totals
- **Amount in Words** — Indian numbering (Lakh, Crore)
- **PDF Download** — Professional tax invoice PDF

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build for Production

```bash
npm run build
npm run preview
```

## First-Time Setup

1. Go to **Company** to verify Dwarka Enterprises details, logo, and UPI QR (pre-filled).
2. Go to **Customers** and add your clients.
3. Click **New Invoice** to create a GST bill.
4. Download PDF or print from the invoice view page.

## Data Storage

All data is stored in your browser's **localStorage**. No server required. Clear browser data will reset invoices — export PDFs for records.

## GST Calculation

For each line item:

- Base Amount = Quantity × Price
- Tax Amount = Base × Tax %
- CGST = Tax Amount ÷ 2
- SGST = Tax Amount ÷ 2
- Total = Base + Tax Amount

Example: ₹1000 @ 18% → CGST ₹90, SGST ₹90, Tax ₹180, Total ₹1180
