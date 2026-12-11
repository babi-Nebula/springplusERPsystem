import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.item.findMany({ orderBy: { name: "asc" } }), {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.code !== "string" || !body.code.trim() || typeof body.name !== "string" || !body.name.trim() || typeof body.unit !== "string" || !body.unit.trim()) {
      return NextResponse.json({ error: "Code, name and unit are required" }, { status: 400 });
    }
    const quantity = Number(body.quantity ?? 0);
    const minimum = Number(body.minimum ?? 0);
    if (!Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(minimum) || minimum < 0) {
      return NextResponse.json({ error: "Quantity and minimum must be valid non-negative numbers" }, { status: 400 });
    }
    const item = await prisma.item.create({
      data: {
        code: body.code.trim(),
        name: body.name.trim(),
        category: typeof body.category === "string" && body.category.trim() ? body.category.trim() : "General",
        unit: body.unit.trim(),
        quantity,
        minimum,
        unitCost: Number(body.unitCost ?? 0),
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "An item with this code already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not save this inventory record" }, { status: 500 });
  }
}
