import Link from "next/link";
import { notFound } from "next/navigation";
import { StatCalculator } from "@/components/stat-calculator";
import { getStatBySlug, statDefinitions } from "@/lib/stats";

export function generateStaticParams() {
  return statDefinitions.map((stat) => ({ slug: stat.slug }));
}

export default async function StatPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const stat = getStatBySlug(slug);

  if (!stat) {
    notFound();
  }

  return (
    <main className="shell">
      <section className="hero">
        <span className="eyebrow">EA FC 26 • Stat {stat.code}</span>
        <h1>Coefficients de {stat.title.toLowerCase()}</h1>
        <p>{stat.description}</p>
        <div className="nav-row">
          <Link className="pill-link" href="/">
            Accueil
          </Link>
          <Link className="pill-link" href="/global">
            Calculateur global
          </Link>
        </div>
      </section>

      <StatCalculator definition={stat} />
    </main>
  );
}
