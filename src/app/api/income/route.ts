import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.income.findMany({ include: { project: true }, orderBy: { createdAt: "desc" } }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const amount = Number(body.amount);
    if (typeof body.payer !== "string" || !body.payer.trim() || body.amount === "" || body.amount == null || !Number.isFinite(amount) || amount < 0) {
      return NextResponse.json({ error: "Payer and a valid amount are required" }, { status: 400 });
    }
    const count = await prisma.income.count();
    const row = await prisma.income.create({
      data: { number: `INC-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`, payer: body.payer.trim(), incomeType: typeof body.incomeType === "string" && body.incomeType.trim() ? body.incomeType.trim() : "Progress Payment", amount },
    });
    return NextResponse.json(row, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save this income record" }, { status: 500 });
  }
}
