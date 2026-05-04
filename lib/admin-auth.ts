import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function requireAdminSession(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get("hsn-admin-session");
  if (!session?.value) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
