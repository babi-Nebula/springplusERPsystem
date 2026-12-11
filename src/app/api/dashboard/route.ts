import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [project, items, requests, expenses, income, usageGroups, historicalUsage] = await Promise.all([
    prisma.project.findFirst({ include: { houses: true } }),
    prisma.item.findMany({ orderBy: { quantity: "asc" } }),
    prisma.materialRequest.findMany({
      where: { status: "Pending" },
      orderBy: { createdAt: "desc" },
      include: { requester: { select: { name: true } } },
    }),
    prisma.expense.aggregate({ _sum: { amount: true } }),
    prisma.income.aggregate({ _sum: { amount: true } }),
    prisma.houseMaterialIssue.groupBy({ by: ["itemId"], _sum: { quantity: true } }),
    prisma.materialUsageHistory.findMany({ orderBy: { quantity: "desc" } }),
  ]);

  const inventoryValue = items.reduce((total, item) => total + item.quantity * item.unitCost, 0);
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const materialUsageByCode = new Map<string, { code: string; name: string; unit: string; quantity: number }>();
  for (const entry of historicalUsage) {
    materialUsageByCode.set(entry.code, {
      code: entry.code,
      name: entry.name,
      unit: entry.unit,
      quantity: entry.quantity,
    });
  }
  for (const group of usageGroups) {
    const item = itemsById.get(group.itemId);
    if (!item) continue;
    const existing = materialUsageByCode.get(item.code);
    if (existing) existing.quantity += group._sum.quantity ?? 0;
    else materialUsageByCode.set(item.code, {
      code: item.code,
      name: item.name,
      unit: item.unit,
      quantity: group._sum.quantity ?? 0,
    });
  }
  const materialUsage = [...materialUsageByCode.values()].sort((a, b) => b.quantity - a.quantity);

  return NextResponse.json({
    project,
    inventoryValue,
    expenses: expenses._sum.amount ?? 0,
    income: income._sum.amount ?? 0,
    items,
    requests,
    materialUsage,
  }, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    },
  });
}
