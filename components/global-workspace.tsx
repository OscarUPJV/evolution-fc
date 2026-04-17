"use client";

import { useState } from "react";
import { AccountPanel } from "@/components/account-panel";
import { GlobalCalculator } from "@/components/global-calculator";
import { SavedPlayersPanel } from "@/components/saved-players-panel";
import type { SessionUser } from "@/lib/auth-types";
import type { SavedPlayer } from "@/lib/stats";

type GlobalWorkspaceProps = {
  currentUser: SessionUser | null;
};

export function GlobalWorkspace({ currentUser }: GlobalWorkspaceProps) {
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
        currentUser={currentUser}
        selectedPlayer={selectedPlayer}
        onPlayerSaved={handlePlayerSaved}
        onCancelEdit={handleCancelEdit}
      />
      {currentUser ? (
        <SavedPlayersPanel
          currentUser={currentUser}
          onEditPlayer={setSelectedPlayer}
          refreshKey={refreshKey}
        />
      ) : null}
      <AccountPanel currentUser={currentUser} />
    </div>
  );
}
