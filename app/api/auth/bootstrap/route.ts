import { NextResponse } from "next/server";
import { applySessionCookie, countUsers, createUserAccount } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const existingUsers = await countUsers();

    if (existingUsers > 0) {
      return NextResponse.json({ error: "Le premier compte existe deja." }, { status: 403 });
    }

    const body = (await request.json()) as { email?: string; password?: string };
    const user = await createUserAccount({
      email: body.email ?? "",
      password: body.password ?? "",
      role: "admin"
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });

    applySessionCookie(response, {
      id: user.id,
      email: user.email,
      role: user.role
    });

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Impossible de creer le premier compte.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
