import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.project.findMany({ include: { houses: true }, orderBy: { createdAt: "desc" } }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json({ error: "Project name is required" }, { status: 400 });
    }
    const floorCount = Number(body.floorCount ?? 1);
    const roomsPerFloor = Number(body.roomsPerFloor ?? 1);
    if (!Number.isInteger(floorCount) || floorCount < 1 || floorCount > 100 ||
      !Number.isInteger(roomsPerFloor) || roomsPerFloor < 1 || roomsPerFloor > 500) {
      return NextResponse.json({ error: "Floor and room counts must be valid positive numbers" }, { status: 400 });
    }
    const project = await prisma.project.create({
      data: {
        name: body.name.trim(),
        client: typeof body.client === "string" && body.client.trim() ? body.client.trim() : "Spring Plus",
        workType: typeof body.workType === "string" && body.workType.trim() ? body.workType.trim() : "Construction",
        floor: typeof body.floor === "string" && body.floor.trim() ? body.floor.trim() : null,
        progress: Number(body.progress ?? 0),
        status: body.status ?? "active",
        houses: {
          create: Array.from({ length: floorCount }, (_, floorIndex) =>
            Array.from({ length: roomsPerFloor }, (_, roomIndex) => ({
              code: `R-${floorIndex + 1}-${roomIndex + 1}`,
              floor: `Floor ${floorIndex + 1}`,
            })),
          ).flat(),
        },
      },
      include: { houses: true },
    });
    return NextResponse.json(project, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save this project record" }, { status: 500 });
  }
}
