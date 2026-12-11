import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.labour.findMany({ orderBy: { createdAt: "desc" } }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.labourName !== "string" || !body.labourName.trim() || typeof body.activity !== "string" || !body.activity.trim() || body.workers === "" || body.workers == null) {
      return NextResponse.json({ error: "Labour name, activity and worker count are required" }, { status: 400 });
    }
    const workers = Number(body.workers);
    const rate = Number(body.rate ?? 0);
    if (!Number.isInteger(workers) || workers < 1 || !Number.isFinite(rate) || rate < 0) {
      return NextResponse.json({ error: "Workers and rate must be valid non-negative numbers" }, { status: 400 });
    }
    const row = await prisma.labour.create({
      data: { date: body.date ?? new Date().toISOString().slice(0, 10), project: body.project ?? "Ayat Real Estate", location: body.location ?? "First Floor", labourName: body.labourName.trim(), activity: body.activity.trim(), category: body.category ?? "General Labour", workers, rate },
    });
    return NextResponse.json(row, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save this labour record" }, { status: 500 });
  }
}
