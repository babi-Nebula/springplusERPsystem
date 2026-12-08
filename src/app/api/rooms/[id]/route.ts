import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || !("status" in payload)) {
    return NextResponse.json({ error: "Room status is required" }, { status: 400 });
  }
  const status = (payload as { status?: unknown }).status;
  if (status !== "completed" && status !== "not_started") {
    return NextResponse.json({ error: "Invalid room status" }, { status: 400 });
  }

  const { id } = await context.params;
  const result = await prisma.$transaction(async (transaction) => {
    const existing = await transaction.house.findUnique({ where: { id }, select: { projectId: true } });
    if (!existing) return null;

    const room = await transaction.house.update({ where: { id }, data: { status } });
    const totalRooms = await transaction.house.count({ where: { projectId: existing.projectId } });
    const completedRooms = await transaction.house.count({
      where: { projectId: existing.projectId, status: "completed" },
    });
    const progress = totalRooms > 0 ? Math.round((completedRooms / totalRooms) * 100) : 0;
    await transaction.project.update({ where: { id: existing.projectId }, data: { progress } });
    return { room, progress };
  });

  if (!result) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  return NextResponse.json(result);
}
