import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.labour.findMany({ orderBy: { createdAt: "desc" } }));
}

export async function POST(request: Request) {
  const body = await request.json();
  if (typeof body.labourName !== "string" || !body.labourName.trim() || !body.activity || !body.workers) {
    return NextResponse.json({ error: "Labour name, activity and worker count are required" }, { status: 400 });
  }
  const row = await prisma.labour.create({
    data: { date: body.date ?? new Date().toISOString().slice(0, 10), project: body.project ?? "Ayat Real Estate", location: body.location ?? "First Floor", labourName: body.labourName.trim(), activity: body.activity, category: body.category ?? "General Labour", workers: Number(body.workers), rate: Number(body.rate ?? 0) },
  });
  return NextResponse.json(row, { status: 201 });
}
