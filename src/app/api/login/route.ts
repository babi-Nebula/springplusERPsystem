import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";

export async function POST(request: Request) {
  const body = await request.json() as { username?: unknown; password?: unknown };
  if (typeof body.username !== "string" || typeof body.password !== "string") {
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const username = body.username.trim().toLowerCase();
  const account = await prisma.user.findUnique({ where: { username } });
  if (!account || account.status !== "active" || !(await verifyPassword(body.password, account.password))) {
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }
  return NextResponse.json({ id: account.id, name: account.name, role: account.role });
}
