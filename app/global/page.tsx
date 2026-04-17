import Link from "next/link";
import { GlobalWorkspace } from "@/components/global-workspace";
import { getSessionUser } from "@/lib/auth";

export default async function GlobalPage() {
  const currentUser = await getSessionUser();

  return (
    <main className="shell">
      <section className="hero">
        <span className="eyebrow">EA FC 26 • Calculateur global</span>
        <h1>Toutes les stats sur une seule page</h1>
        <p>
          Modifie directement les sous-stats dans chaque bloc pour recalculer RAP, TIR, PAS, DRI,
          DEF, PHY et la note moyenne.
        </p>
        <div className="nav-row">
          <Link className="pill-link" href="/">
            Retour a l&apos;accueil
          </Link>
          {!currentUser ? (
            <Link className="pill-link" href="/login">
              Se connecter
            </Link>
          ) : null}
        </div>
      </section>

      <GlobalWorkspace currentUser={currentUser} />
    </main>
  );
}
