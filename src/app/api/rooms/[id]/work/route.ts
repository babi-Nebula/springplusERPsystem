import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const roomWorkGroups: Record<string, string[]> = {
  A: ["PPR line chiseling work", "PPR installation work with fixture", "Pressure test", "Plastering"],
  B: ["Core drilling Ø110", "Core drilling Ø75", "Core drilling Ø50"],
  C: ["PVC Ø110 riser and connection", "PVC Ø75", "PVC Ø50 riser connection"],
  D: ["Marble staircase", "Marble landing", "Marble skirting"],
  E: ["Limestone copping at backside balcony"],
  F: ["Concrete casting", "Carpentry and joinery", "Concret cast", "Plaster"],
  G: ["Gypsum board", "Carpentry", "Gypsum board", "Gypsum chuck"],
  H: ["Down pipe work", "Ø110 core drilling with installation"],
};

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const house = await prisma.house.findUnique({ where: { id }, include: { workItems: { orderBy: { createdAt: "asc" } } } });
  if (!house) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  if (house.workItems.length === 0) {
    await prisma.roomWorkItem.createMany({
      data: Object.entries(roomWorkGroups).flatMap(([section, workNames]) =>
        workNames.map((workName) => ({ houseId: id, section, workName })),
      ),
      skipDuplicates: true,
    });
  }

  const workItems = await prisma.roomWorkItem.findMany({
    where: { houseId: id },
    orderBy: [{ section: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(workItems);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json();
  const workId = typeof body.workId === "string" ? body.workId : "";
  if (!workId) return NextResponse.json({ error: "Work item is required" }, { status: 400 });

  const existing = await prisma.roomWorkItem.findUnique({ where: { id: workId } });
  if (!existing || existing.houseId !== id) return NextResponse.json({ error: "Work item not found" }, { status: 404 });

  const beforeAmount = body.beforeAmount === undefined ? existing.beforeAmount : Number(body.beforeAmount);
  const afterAmount = body.afterAmount === undefined ? existing.afterAmount : Number(body.afterAmount);
  if (!Number.isFinite(beforeAmount) || beforeAmount < 0 || !Number.isFinite(afterAmount) || afterAmount < 0) {
    return NextResponse.json({ error: "Before and after amounts must be valid non-negative numbers" }, { status: 400 });
  }

  const now = new Date();
  const updated = await prisma.roomWorkItem.update({
    where: { id: workId },
    data: {
      beforeAmount,
      afterAmount,
      beforePaid: body.beforePaid === true,
      afterPaid: body.afterPaid === true,
      beforePaidAt: body.beforePaid === true ? existing.beforePaidAt ?? now : null,
      afterPaidAt: body.afterPaid === true ? existing.afterPaidAt ?? now : null,
      ...(typeof body.inspectorStatus === "string" ? {
        inspectorStatus: body.inspectorStatus,
        inspectorName: typeof body.inspectorName === "string" ? body.inspectorName.trim() || null : existing.inspectorName,
        inspectorSignedAt: body.inspectorStatus === "signed" ? now : null,
      } : {}),
      ...(typeof body.founderStatus === "string" ? {
        founderStatus: body.founderStatus,
        founderName: typeof body.founderName === "string" ? body.founderName.trim() || null : existing.founderName,
        founderVerifiedAt: body.founderStatus === "verified" ? now : null,
      } : {}),
    },
  });
  return NextResponse.json(updated);
}
