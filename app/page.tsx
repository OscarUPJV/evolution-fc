import Link from "next/link";
import { ShaderBackground } from "@/components/shader-background";
import { statDefinitions } from "@/lib/stats";

export default function HomePage() {
  return (
    <main className="home-stage home-stage-clean">
      <ShaderBackground />

      <section className="home-21st-content">
        <span className="home-kicker">EA FC 26</span>
        <h1 className="home-21st-title home-plain-title">Evolution FC</h1>

        <div className="home-cta-shell">
          <Link className="home-cta-button" href="/global">
            <span>Ouvrir le calculateur</span>
            <span className="home-cta-arrow">→</span>
          </Link>
        </div>

        <div className="home-stat-strip" aria-label="Acces rapides aux stats">
          {statDefinitions.map((stat) => (
            <Link key={stat.slug} className="home-stat-pill" href={`/stat/${stat.slug}`}>
              {stat.code}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
