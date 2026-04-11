"use client";

import { useState } from "react";
import { GlobalCalculator } from "@/components/global-calculator";
import { SavedPlayersPanel } from "@/components/saved-players-panel";
import type { SavedPlayer } from "@/lib/stats";

export function GlobalWorkspace() {
  const [selectedPlayer, setSelectedPlayer] = useState<SavedPlayer | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  function handlePlayerSaved(player: SavedPlayer) {
    setSelectedPlayer(player);
    setRefreshKey((current) => current + 1);
  }

  function handleCancelEdit() {
    setSelectedPlayer(null);
  }

  return (
    <div className="page-grid">
      <GlobalCalculator
        selectedPlayer={selectedPlayer}
        onPlayerSaved={handlePlayerSaved}
        onCancelEdit={handleCancelEdit}
      />
      <SavedPlayersPanel onEditPlayer={setSelectedPlayer} refreshKey={refreshKey} />
    </div>
  );
}
