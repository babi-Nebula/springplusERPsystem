import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.income.findMany({ include: { project: true }, orderBy: { createdAt: "desc" } }));
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.payer || !body.amount) return NextResponse.json({ error: "Payer and amount are required" }, { status: 400 });
  const count = await prisma.income.count();
  const row = await prisma.income.create({
    data: { number: `INC-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`, payer: body.payer, incomeType: body.incomeType ?? "Progress Payment", amount: Number(body.amount) },
  });
  return NextResponse.json(row, { status: 201 });
}
