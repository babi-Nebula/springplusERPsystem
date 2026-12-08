import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRoomMaterialAllowance } from "@/lib/material-allowances";

export async function GET() {
  const issues = await prisma.houseMaterialIssue.findMany({
    orderBy: { createdAt: "desc" },
    include: { house: true, item: true },
  });

  return NextResponse.json(issues.map((issue) => ({
    id: issue.id,
    houseCode: issue.house.code,
    floor: issue.house.floor,
    itemName: issue.item.name,
    quantity: issue.quantity,
    unit: issue.item.unit,
    issuedBy: issue.issuedBy,
    reason: issue.reason,
    houseId: issue.houseId,
    itemId: issue.itemId,
    createdAt: issue.createdAt,
  })));
}

export async function POST(request: Request) {
  const body = await request.json();
  const houseId = typeof body.houseId === "string" ? body.houseId : "";
  const itemId = typeof body.itemId === "string" ? body.itemId : "";
  const issuedBy = typeof body.issuedBy === "string" ? body.issuedBy.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const quantity = Number(body.quantity);

  if (!houseId || !itemId || !issuedBy || !Number.isInteger(quantity) || quantity <= 0) {
    return NextResponse.json({ error: "House, material, a positive whole quantity and taker name are required" }, { status: 400 });
  }

  const result = await prisma.$transaction(async (transaction) => {
    const [house, item, issued] = await Promise.all([
      transaction.house.findUnique({ where: { id: houseId } }),
      transaction.item.findUnique({ where: { id: itemId } }),
      transaction.houseMaterialIssue.aggregate({ where: { houseId, itemId }, _sum: { quantity: true } }),
    ]);

    if (!house || !item) return { status: 404, body: { error: "House or material was not found" } };

    const allowance = getRoomMaterialAllowance(house.floor, item.code);
    const alreadyIssued = issued._sum.quantity ?? 0;
    const excess = Math.max(0, alreadyIssued + quantity - allowance);
    if (excess > 0 && !reason) {
      return {
        status: 400,
        body: {
          error: "This issue exceeds the per-room allowance. Enter a reason to continue.",
          exceededAllowance: true,
          allowance,
          alreadyIssued,
          requested: quantity,
          excess,
        },
      };
    }

    const stockUpdate = await transaction.item.updateMany({
      where: { id: itemId, quantity: { gte: quantity } },
      data: { quantity: { decrement: quantity } },
    });
    if (stockUpdate.count !== 1) {
      return { status: 409, body: { error: `Not enough stock. Available quantity: ${item.quantity}` } };
    }

    const issue = await transaction.houseMaterialIssue.create({
      data: { houseId, itemId, quantity, issuedBy, reason: reason || null },
      include: { house: true, item: true },
    });

    return {
      status: 201,
      body: {
        id: issue.id,
        houseCode: issue.house.code,
        floor: issue.house.floor,
        itemName: issue.item.name,
        quantity: issue.quantity,
        unit: issue.item.unit,
        issuedBy: issue.issuedBy,
        reason: issue.reason,
        houseId: issue.houseId,
        itemId: issue.itemId,
        createdAt: issue.createdAt,
      },
    };
  });

  return NextResponse.json(result.body, { status: result.status });
}
