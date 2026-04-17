import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { mapPlayerRow, normalizePlayerPayload, PlayerPayload } from "@/lib/player-payload";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();

    if (!sessionUser) {
      return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("players")
      .select("id, first_name, last_name, custom_overall, calculated_average, stats, created_at, created_by")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      players: (data ?? []).map(mapPlayerRow)
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Impossible de charger les joueurs enregistrés.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser();

    if (!sessionUser) {
      return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
    }

    const body = (await request.json()) as PlayerPayload;
    const player = normalizePlayerPayload(body);
    const supabase = getSupabaseServerClient();

    const { data, error } = await supabase
      .from("players")
      .insert({
        first_name: player.firstName,
        last_name: player.lastName,
        custom_overall: player.customOverall,
        calculated_average: player.calculatedAverage,
        stats: player.stats,
        created_by: sessionUser.id
      })
      .select("id, first_name, last_name, custom_overall, calculated_average, stats, created_at, created_by")
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ player: mapPlayerRow(data) }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Impossible d'enregistrer le joueur.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const sessionUser = await getSessionUser();

    if (!sessionUser) {
      return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
    }

    const body = (await request.json()) as PlayerPayload & { id?: string };
    const id = body.id?.trim();

    if (!id) {
      return NextResponse.json({ error: "L'identifiant du joueur est obligatoire." }, { status: 400 });
    }

    const player = normalizePlayerPayload(body);
    const supabase = getSupabaseServerClient();

    let updateQuery = supabase
      .from("players")
      .update({
        first_name: player.firstName,
        last_name: player.lastName,
        custom_overall: player.customOverall,
        calculated_average: player.calculatedAverage,
        stats: player.stats
      })
      .eq("id", id);

    if (sessionUser.role !== "admin") {
      updateQuery = updateQuery.eq("created_by", sessionUser.id);
    }

    const { data, error } = await updateQuery
      .select("id, first_name, last_name, custom_overall, calculated_average, stats, created_at, created_by")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return NextResponse.json({ error: "Joueur introuvable ou non modifiable." }, { status: 404 });
    }

    return NextResponse.json({ player: mapPlayerRow(data) });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Impossible de modifier le joueur.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const sessionUser = await getSessionUser();

    if (!sessionUser) {
      return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
    }

    if (sessionUser.role !== "admin") {
      return NextResponse.json({ error: "Acces reserve aux administrateurs." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) {
      return NextResponse.json({ error: "L'identifiant du joueur est obligatoire." }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { error, count } = await supabase
      .from("players")
      .delete({ count: "exact" })
      .eq("id", id);

    if (error) {
      throw error;
    }

    if (!count) {
      return NextResponse.json({ error: "Joueur introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Impossible de supprimer le joueur.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
