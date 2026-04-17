import { NextResponse } from "next/server";
import { applySessionCookie, authenticateUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const sessionUser = await authenticateUser(body.email ?? "", body.password ?? "");

    if (!sessionUser) {
      return NextResponse.json({ error: "Identifiants invalides." }, { status: 401 });
    }

    const response = NextResponse.json({ user: sessionUser });
    applySessionCookie(response, sessionUser);

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Impossible de se connecter.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
