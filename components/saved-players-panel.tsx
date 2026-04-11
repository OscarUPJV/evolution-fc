"use client";

import { useEffect, useState } from "react";
import type { SavedPlayer } from "@/lib/stats";

type SavedPlayersPanelProps = {
  onEditPlayer: (player: SavedPlayer) => void;
  refreshKey: number;
};

export function SavedPlayersPanel({ onEditPlayer, refreshKey }: SavedPlayersPanelProps) {
  const [players, setPlayers] = useState<SavedPlayer[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPlayers() {
      setStatus("loading");
      setErrorMessage("");

      try {
        const response = await fetch("/api/players", { cache: "no-store" });
        const data = (await response.json()) as { players?: SavedPlayer[]; error?: string };

        if (!response.ok) {
          throw new Error(data.error ?? "Impossible de charger les joueurs.");
        }

        if (active) {
          setPlayers(data.players ?? []);
          setStatus("idle");
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : "Erreur inconnue.");
          setStatus("error");
        }
      }
    }

    void loadPlayers();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <h2>Joueurs sauvegardes</h2>
          <p className="muted">Cette liste vient de Supabase.</p>
        </div>
      </div>

      {status === "loading" ? <p className="muted">Chargement...</p> : null}
      {status === "error" ? <p className="error-text">{errorMessage}</p> : null}
      {status === "idle" && players.length === 0 ? (
        <p className="muted">Aucun joueur enregistre pour l&apos;instant.</p>
      ) : null}

      <div className="saved-player-list">
        {players.map((player) => {
          return (
            <article className="saved-player-card" key={player.id}>
              <div className="saved-player-head">
                <div className="saved-player-main">
                  <h3>
                    {player.firstName} {player.lastName}
                  </h3>
                  <p className="muted">Enregistre le {new Date(player.createdAt).toLocaleString("fr-FR")}</p>
                </div>
                <div className="saved-overall-badge">{player.customOverall}</div>
              </div>

              <div className="saved-meta-row">
                <span className="summary-pill">
                  <span className="muted">Generale saisie</span>
                  <strong>{player.customOverall}</strong>
                </span>
                <span className="summary-pill">
                  <span className="muted">Moyenne calculee</span>
                  <strong>{Math.round(player.calculatedAverage)}</strong>
                </span>
              </div>

              <div className="saved-player-actions-row">
                <button className="secondary-button" type="button" onClick={() => onEditPlayer(player)}>
                  Modifier dans le calculateur
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
