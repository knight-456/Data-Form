import { NextResponse } from "next/server";
import { btlDb } from "@repo/db";

export async function GET() {
  const products = btlDb.getProducts();
  return NextResponse.json({ success: true, products });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, sku, category = "SaaS Suite", price = 199, stock = 50, status = "IN_STOCK" } = body;

    if (!name || !sku) {
      return NextResponse.json(
        { error: "Product name and SKU are required" },
        { status: 400 }
      );
    }

    const newProduct = btlDb.createProduct({
      name,
      sku,
      category,
      price,
      stock,
      status,
    });

    return NextResponse.json({ success: true, product: newProduct }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to create product", details: err?.message }, { status: 500 });
  }
}
