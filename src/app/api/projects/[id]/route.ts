import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const body = await request.json();
    const project = await prisma.project.update({
      where: { id },
      data: {
        ...(typeof body.name === "string" && body.name.trim() ? { name: body.name.trim() } : {}),
        ...(typeof body.client === "string" ? { client: body.client.trim() } : {}),
        ...(typeof body.workType === "string" ? { workType: body.workType.trim() } : {}),
        ...(typeof body.floor === "string" ? { floor: body.floor.trim() || null } : {}),
        ...(typeof body.status === "string" ? { status: body.status } : {}),
      },
      include: { houses: true },
    });
    return NextResponse.json(project);
  } catch {
    return NextResponse.json({ error: "Project not found or could not be updated" }, { status: 404 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    await prisma.$transaction([
      prisma.materialRequest.updateMany({ where: { projectId: id }, data: { projectId: null } }),
      prisma.expense.updateMany({ where: { projectId: id }, data: { projectId: null } }),
      prisma.income.updateMany({ where: { projectId: id }, data: { projectId: null } }),
      prisma.house.deleteMany({ where: { projectId: id } }),
      prisma.project.delete({ where: { id } }),
    ]);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Project not found or could not be deleted" }, { status: 404 });
  }
}
