"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/lib/auth-types";
import {
  calculateGlobalMetrics,
  clampStat,
  getMetricGradient,
  globalDefaults,
  type SavedPlayer
} from "@/lib/stats";

type GlobalCalculatorProps = {
  currentUser: SessionUser | null;
  selectedPlayer: SavedPlayer | null;
  onPlayerSaved: (player: SavedPlayer) => void;
  onCancelEdit: () => void;
};

function createDefaultValues() {
  return Object.fromEntries(Object.entries(globalDefaults).map(([key, value]) => [key, String(value)]));
}

export function GlobalCalculator({
  currentUser,
  selectedPlayer,
  onPlayerSaved,
  onCancelEdit
}: GlobalCalculatorProps) {
  const canSave = Boolean(currentUser);
  const [values, setValues] = useState<Record<string, string>>(createDefaultValues());
  const [adjusted, setAdjusted] = useState<Record<string, boolean>>({});
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [customOverall, setCustomOverall] = useState("82");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [saveMessage, setSaveMessage] = useState("");
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPlayer) {
      return;
    }

    setValues(
      Object.fromEntries(
        Object.entries(globalDefaults).map(([key, defaultValue]) => [
          key,
          String(selectedPlayer.stats[key] ?? defaultValue)
        ])
      )
    );
    setAdjusted({});
    setFirstName(selectedPlayer.firstName);
    setLastName(selectedPlayer.lastName);
    setCustomOverall(String(selectedPlayer.customOverall));
    setEditingPlayerId(selectedPlayer.id);
    setSaveState("idle");
    setSaveMessage(`Edition de ${selectedPlayer.firstName} ${selectedPlayer.lastName}.`);
  }, [selectedPlayer]);

  const normalizedValues = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, clampStat(Number(value))])
  );

  const metrics = calculateGlobalMetrics(normalizedValues);
  const average = metrics.reduce((sum, metric) => sum + metric.value, 0) / metrics.length;
  const sorted = [...metrics].sort((a, b) => b.value - a.value);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  function updateValue(key: string, nextValue: string) {
    setValues((current) => ({
      ...current,
      [key]: nextValue
    }));
  }

  function sanitizeValue(key: string, nextValue: string) {
    const sanitized = clampStat(Number(nextValue)).toString();
    setValues((current) => ({
      ...current,
      [key]: sanitized
    }));
    setAdjusted((current) => ({
      ...current,
      [key]: String(nextValue) !== sanitized
    }));
  }

  function resetAll() {
    setValues(createDefaultValues());
    setAdjusted({});
    setFirstName("");
    setLastName("");
    setCustomOverall("82");
    setEditingPlayerId(null);
    setSaveState("idle");
    setSaveMessage("");
    onCancelEdit();
  }

  async function savePlayer() {
    if (!canSave) {
      setSaveState("error");
      setSaveMessage("Connecte-toi pour sauvegarder une evolution.");
      return;
    }

    setSaveState("saving");
    setSaveMessage("");

    try {
      const response = await fetch("/api/players", {
        method: editingPlayerId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id: editingPlayerId,
          firstName,
          lastName,
          customOverall: clampStat(Number(customOverall)),
          stats: normalizedValues
        })
      });

      const data = (await response.json()) as { player?: SavedPlayer; error?: string };

      if (!response.ok || !data.player) {
        throw new Error(data.error ?? "Impossible d'enregistrer le joueur.");
      }

      setSaveState("success");
      setEditingPlayerId(data.player.id);
      setSaveMessage(
        editingPlayerId
          ? `${data.player.firstName} ${data.player.lastName} a ete mis a jour.`
          : `${data.player.firstName} ${data.player.lastName} a ete sauvegarde.`
      );
      onPlayerSaved(data.player);
    } catch (error) {
      setSaveState("error");
      setSaveMessage(error instanceof Error ? error.message : "Erreur inconnue.");
    }
  }

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <h2>Calculateur global</h2>
          <p className="muted">
            Toutes les sous-stats sont regroupees ici. Les six notes et la moyenne se recalculent en
            direct.
          </p>
        </div>
        <button className="reset-button" type="button" onClick={resetAll}>
          Reinitialiser
        </button>
      </div>

      <div className="summary-card" style={{ marginTop: 20 }}>
        <div>
          <h3>Resume global</h3>
          <div className="summary-score">
            <strong>{Math.round(average)}</strong>
            <span className="small-label">Note moyenne</span>
          </div>
          <p className="muted">
            {best.code} mene actuellement le profil du joueur, tandis que {worst.code} reste la zone
            la plus faible.
          </p>
        </div>
        <div className="pill-stack">
          <div className="summary-pill">
            <span className="muted">Point fort</span>
            <strong>
              {best.code} {Math.round(best.value)}
            </strong>
          </div>
          <div className="summary-pill">
            <span className="muted">Point faible</span>
            <strong>
              {worst.code} {Math.round(worst.value)}
            </strong>
          </div>
        </div>
      </div>

      <div className="save-player-panel">
        <div className="section-head">
          <div>
            <h3>{editingPlayerId ? "Modifier un joueur" : "Sauvegarder un joueur"}</h3>
            <p className="muted">
              {!canSave
                ? "Le calculateur reste accessible sans connexion, mais la sauvegarde et la consultation des evolutions demandent un compte."
                : editingPlayerId
                  ? "Tu peux mettre a jour cette evolution si elle t'appartient, ou si tu es admin."
                  : "Renseigne l'identite du joueur, sa generale manuelle, puis enregistre-le dans Supabase avec toutes ses stats."}
            </p>
          </div>
          {editingPlayerId && canSave ? (
            <button className="secondary-button" type="button" onClick={resetAll}>
              Quitter la modification
            </button>
          ) : null}
        </div>

        <div className="save-player-grid">
          <div className="input-row">
            <label htmlFor="first-name">Prenom</label>
            <input
              id="first-name"
              type="text"
              value={firstName}
              disabled={!canSave}
              onChange={(event) => setFirstName(event.target.value)}
            />
          </div>

          <div className="input-row">
            <label htmlFor="last-name">Nom</label>
            <input
              id="last-name"
              type="text"
              value={lastName}
              disabled={!canSave}
              onChange={(event) => setLastName(event.target.value)}
            />
          </div>

          <div className="input-row">
            <label htmlFor="custom-overall">Generale</label>
            <input
              id="custom-overall"
              type="number"
              min={0}
              max={99}
              value={customOverall}
              disabled={!canSave}
              onChange={(event) => setCustomOverall(event.target.value)}
              onBlur={(event) => setCustomOverall(String(clampStat(Number(event.target.value))))}
            />
          </div>
        </div>

        <div className="save-player-actions">
          <button
            className="reset-button"
            type="button"
            onClick={savePlayer}
            disabled={saveState === "saving" || !canSave}
          >
            {saveState === "saving"
              ? "Sauvegarde..."
              : !canSave
                ? "Connexion requise"
                : editingPlayerId
                ? "Mettre a jour le joueur"
                : "Sauvegarder le joueur"}
          </button>
          {saveMessage ? (
            <p className={saveState === "error" ? "error-text" : "success-text"}>{saveMessage}</p>
          ) : null}
        </div>
      </div>

      <div className="metric-grid" style={{ marginTop: 22 }}>
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.code}>
            <h3>{metric.title}</h3>
            <div className="metric-value">
              <strong>{Math.round(metric.value)}</strong>
              <span>{metric.code}</span>
            </div>
            <div className="exact">Valeur exacte: {metric.value.toFixed(2)}</div>
            <div className="meter">
              <span
                style={{
                  width: `${(metric.value / 99) * 100}%`,
                  background: getMetricGradient(metric.value)
                }}
              />
            </div>
            <div className="input-grid">
              {metric.inputs.map((input) => (
                <div className="input-row" key={input.key}>
                  <label htmlFor={input.key}>{input.label}</label>
                  <input
                    id={input.key}
                    type="number"
                    min={0}
                    max={99}
                    value={values[input.key] ?? String(input.defaultValue)}
                    className={adjusted[input.key] ? "is-adjusted" : undefined}
                    onChange={(event) => updateValue(input.key, event.target.value)}
                    onBlur={(event) => sanitizeValue(input.key, event.target.value)}
                  />
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
