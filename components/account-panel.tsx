"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PublicUser, SessionUser, UserRole } from "@/lib/auth-types";
import { LogoutButton } from "@/components/logout-button";

type AccountPanelProps = {
  currentUser: SessionUser | null;
};

export function AccountPanel({ currentUser }: AccountPanelProps) {
  if (!currentUser) {
    return (
      <section className="panel">
        <div className="section-head">
          <div>
            <h2>Connexion</h2>
            <p className="muted">
              Connecte-toi pour consulter les evolutions existantes et, si tu es admin, en creer de nouvelles.
            </p>
          </div>
          <Link className="pill-link" href="/login">
            Aller a la connexion
          </Link>
        </div>
      </section>
    );
  }

  const isAdmin = currentUser.role === "admin";
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    let active = true;

    async function loadUsers() {
      setStatus("loading");
      setMessage("");

      try {
        const response = await fetch("/api/users", { cache: "no-store" });
        const data = (await response.json()) as { users?: PublicUser[]; error?: string };

        if (!response.ok) {
          throw new Error(data.error ?? "Impossible de charger les comptes.");
        }

        if (active) {
          setUsers(data.users ?? []);
          setStatus("idle");
        }
      } catch (error) {
        if (active) {
          setStatus("error");
          setMessage(error instanceof Error ? error.message : "Erreur inconnue.");
        }
      }
    }

    void loadUsers();

    return () => {
      active = false;
    };
  }, [isAdmin]);

  async function handleCreateUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password, role })
      });

      const data = (await response.json()) as { user?: PublicUser; error?: string };

      if (!response.ok || !data.user) {
        throw new Error(data.error ?? "Impossible de creer le compte.");
      }

      const createdUser = data.user;
      setUsers((current) => [...current, createdUser]);
      setEmail("");
      setPassword("");
      setRole("user");
      setStatus("idle");
      setMessage(`Compte ${createdUser.email} cree.`);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Erreur inconnue.");
    }
  }

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <h2>Compte</h2>
          <p className="muted">
            Connecte en tant que {currentUser.email} ({currentUser.role}).
          </p>
        </div>
        <LogoutButton />
      </div>

      {isAdmin ? (
        <>
          <div className="account-user-list">
            {users.map((user) => (
              <article className="account-user-card" key={user.id}>
                <div>
                  <strong>{user.email}</strong>
                  <p className="muted">Cree le {new Date(user.createdAt).toLocaleString("fr-FR")}</p>
                </div>
                <span className={`account-role-badge account-role-${user.role}`}>{user.role}</span>
              </article>
            ))}
          </div>

          <form className="account-create-form" onSubmit={handleCreateUser}>
            <div className="account-create-grid">
              <div className="auth-field">
                <label htmlFor="new-user-email">Nouvel e-mail</label>
                <input
                  id="new-user-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="user@evolutionfc.fr"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="new-user-password">Mot de passe</label>
                <input
                  id="new-user-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Au moins 8 caracteres"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="new-user-role">Role</label>
                <select
                  id="new-user-role"
                  className="auth-select"
                  value={role}
                  onChange={(event) => setRole(event.target.value === "admin" ? "admin" : "user")}
                >
                  <option value="user">Utilisateur</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="auth-actions">
              <button className="reset-button" type="submit" disabled={status === "loading"}>
                {status === "loading" ? "Creation..." : "Creer le compte"}
              </button>
              {message ? (
                <p className={status === "error" ? "error-text" : "success-text"}>{message}</p>
              ) : null}
            </div>
          </form>
        </>
      ) : (
        <p className="muted" style={{ marginTop: 18 }}>
          Ce compte peut consulter les joueurs sauvegardes, mais pas creer de comptes ni modifier les evolutions.
        </p>
      )}
    </section>
  );
}
