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
  const [actionMessage, setActionMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  async function deletePlayer(player: SavedPlayer) {
    setDeletingId(player.id);
    setErrorMessage("");
    setActionMessage("");

    try {
      const response = await fetch(`/api/players?id=${encodeURIComponent(player.id)}`, {
        method: "DELETE"
      });
      const data = (await response.json()) as { success?: boolean; error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Impossible de supprimer le joueur.");
      }

      setPlayers((current) => current.filter((item) => item.id !== player.id));
      setActionMessage(`${player.firstName} ${player.lastName} a ete supprime.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Erreur inconnue.");
    } finally {
      setDeletingId(null);
    }
  }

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
      {status !== "error" && errorMessage ? <p className="error-text">{errorMessage}</p> : null}
      {actionMessage ? <p className="success-text">{actionMessage}</p> : null}
      {status === "idle" && players.length === 0 ? (
        <p className="muted">Aucun joueur enregistre pour l&apos;instant.</p>
      ) : null}

      <div className="saved-player-list">
        {players.map((player) => {
          const isDeleting = deletingId === player.id;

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
                <button className="secondary-button" type="button" onClick={() => onEditPlayer(player)} disabled={isDeleting}>
                  Modifier dans le calculateur
                </button>
                <button
                  className="danger-button"
                  type="button"
                  onClick={() => void deletePlayer(player)}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Suppression..." : "Supprimer"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
