import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json(await prisma.materialRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: { requester: { select: { name: true } }, project: true },
  }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const quantity = Number(body.quantity);
    if (typeof body.itemName !== "string" || !body.itemName.trim() || typeof body.destination !== "string" || !body.destination.trim() || !Number.isFinite(quantity) || quantity <= 0) {
      return NextResponse.json({ error: "Item, quantity and destination are required" }, { status: 400 });
    }

    const founder = await prisma.user.findUnique({ where: { username: "wondwosen" } });
    if (!founder) {
      return NextResponse.json({ error: "The founder account is required to create material requests" }, { status: 409 });
    }
    const count = await prisma.materialRequest.count();
    const created = await prisma.materialRequest.create({
      data: {
        number: `MR-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`,
        itemName: body.itemName.trim(),
        quantity,
        unit: typeof body.unit === "string" && body.unit.trim() ? body.unit.trim() : "Piece",
        destination: body.destination.trim(),
        purpose: typeof body.purpose === "string" && body.purpose.trim() ? body.purpose.trim() : "Construction work",
        status: body.status ?? "Pending",
        requesterId: founder.id,
        projectId: body.projectId ?? null,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save this material request" }, { status: 500 });
  }
}
