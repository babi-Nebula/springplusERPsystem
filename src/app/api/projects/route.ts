import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.project.findMany({ include: { houses: true }, orderBy: { createdAt: "desc" } }));
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.name) return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  const project = await prisma.project.create({
    data: { name: body.name, client: body.client ?? "Spring Plus", workType: body.workType ?? "Construction", floor: body.floor, progress: Number(body.progress ?? 0), status: body.status ?? "active" },
  });
  return NextResponse.json(project, { status: 201 });
}
