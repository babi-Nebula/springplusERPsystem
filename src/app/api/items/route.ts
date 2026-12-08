import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.item.findMany({ orderBy: { name: "asc" } }));
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.code || !body.name || !body.unit) {
    return NextResponse.json({ error: "Code, name and unit are required" }, { status: 400 });
  }
  const item = await prisma.item.create({
    data: {
      code: body.code,
      name: body.name,
      category: body.category ?? "General",
      unit: body.unit,
      quantity: Number(body.quantity ?? 0),
      minimum: Number(body.minimum ?? 0),
      unitCost: Number(body.unitCost ?? 0),
    },
  });
  return NextResponse.json(item, { status: 201 });
}
