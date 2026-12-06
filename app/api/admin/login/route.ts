import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const pwd = String(form.get("password") ?? "");
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET || pwd !== process.env.ADMIN_PASSWORD) {
    return NextResponse.redirect(new URL("/admin/login?e=1", req.url), 303);
  }
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(ADMIN_COOKIE, await adminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
