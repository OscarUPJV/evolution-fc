import { NextResponse } from "next/server";
import { createUserAccount, getSessionUser, listUsers } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();

    if (!sessionUser) {
      return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
    }

    if (sessionUser.role !== "admin") {
      return NextResponse.json({ error: "Acces reserve aux administrateurs." }, { status: 403 });
    }

    const users = await listUsers();
    return NextResponse.json({ users });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Impossible de charger les comptes.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser();

    if (!sessionUser) {
      return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
    }

    if (sessionUser.role !== "admin") {
      return NextResponse.json({ error: "Acces reserve aux administrateurs." }, { status: 403 });
    }

    const body = (await request.json()) as {
      email?: string;
      password?: string;
      role?: "admin" | "user";
    };

    const user = await createUserAccount({
      email: body.email ?? "",
      password: body.password ?? "",
      role: body.role === "admin" ? "admin" : "user"
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Impossible de creer le compte.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
