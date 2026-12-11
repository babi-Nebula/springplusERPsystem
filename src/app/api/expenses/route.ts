import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.expense.findMany({
    include: { recorder: { select: { name: true } }, project: true },
    orderBy: { createdAt: "desc" },
  }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const amount = Number(body.amount);
    if (typeof body.category !== "string" || !body.category.trim() || body.amount === "" || body.amount == null || !Number.isFinite(amount) || amount < 0) {
      return NextResponse.json({ error: "Category and a valid amount are required" }, { status: 400 });
    }
    const recorder = await prisma.user.findFirst({ where: { status: "active" }, orderBy: { createdAt: "asc" } });
    if (!recorder) return NextResponse.json({ error: "An active user is required to record expenses" }, { status: 409 });
    const count = await prisma.expense.count();
    const row = await prisma.expense.create({
      data: { number: `EXP-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`, category: body.category.trim(), description: typeof body.description === "string" ? body.description.trim() : "", amount, paymentStatus: body.paymentStatus ?? "paid", recorderId: recorder.id },
    });
    return NextResponse.json(row, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save this expense record" }, { status: 500 });
  }
}
