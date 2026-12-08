import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
