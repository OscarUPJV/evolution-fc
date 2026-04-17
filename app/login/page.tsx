import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { countUsers, getSessionUser } from "@/lib/auth";

export default async function LoginPage() {
  const sessionUser = await getSessionUser();

  if (sessionUser) {
    redirect("/global");
  }

  const hasUsers = (await countUsers()) > 0;

  return (
    <main className="shell auth-shell">
      <section className="hero auth-hero">
        <span className="eyebrow">EA FC 26 • Connexion</span>
        <h1>{hasUsers ? "Connecte-toi a Evolution FC" : "Cree le premier compte admin"}</h1>
        <p>
          {hasUsers
            ? "Les comptes utilisateur peuvent consulter les evolutions. Les comptes admin peuvent aussi enregistrer les joueurs et gerer les comptes."
            : "Aucun compte n'existe encore. Cree ici le premier administrateur pour initialiser l'application."}
        </p>
        <LoginForm bootstrapMode={!hasUsers} />
      </section>
    </main>
  );
}
