import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const body = await request.json();
    const quantity = body.quantity === undefined ? undefined : Number(body.quantity);
    const minimum = body.minimum === undefined ? undefined : Number(body.minimum);
    const unitCost = body.unitCost === undefined ? undefined : Number(body.unitCost);
    if ((quantity !== undefined && (!Number.isFinite(quantity) || quantity < 0)) ||
      (minimum !== undefined && (!Number.isFinite(minimum) || minimum < 0)) ||
      (unitCost !== undefined && (!Number.isFinite(unitCost) || unitCost < 0))) {
      return NextResponse.json({ error: "Stock values must be valid non-negative numbers" }, { status: 400 });
    }
    const item = await prisma.item.update({
      where: { id },
      data: {
        ...(typeof body.code === "string" && body.code.trim() ? { code: body.code.trim() } : {}),
        ...(typeof body.name === "string" && body.name.trim() ? { name: body.name.trim() } : {}),
        ...(typeof body.category === "string" ? { category: body.category.trim() || "General" } : {}),
        ...(typeof body.unit === "string" && body.unit.trim() ? { unit: body.unit.trim() } : {}),
        ...(quantity !== undefined ? { quantity } : {}),
        ...(minimum !== undefined ? { minimum } : {}),
        ...(unitCost !== undefined ? { unitCost } : {}),
      },
    });
    return NextResponse.json(item);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "An item with this code already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Item not found or could not be updated" }, { status: 404 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    await prisma.item.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Item not found or still in use" }, { status: 404 });
  }
}
