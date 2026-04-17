"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginFormProps = {
  bootstrapMode: boolean;
};

export function LoginForm({ bootstrapMode }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");
    setMessage("");

    try {
      const response = await fetch(bootstrapMode ? "/api/auth/bootstrap" : "/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Impossible de continuer.");
      }

      router.push("/global");
      router.refresh();
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Erreur inconnue.");
      return;
    }

    setState("idle");
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-input-grid">
        <div className="auth-field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@evolutionfc.fr"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            autoComplete={bootstrapMode ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Au moins 8 caracteres"
          />
        </div>
      </div>

      <div className="auth-actions">
        <button className="reset-button" type="submit" disabled={state === "loading"}>
          {state === "loading"
            ? "Chargement..."
            : bootstrapMode
              ? "Creer le premier admin"
              : "Se connecter"}
        </button>
        {message ? <p className="error-text">{message}</p> : null}
      </div>
    </form>
  );
}
