"use client";

import { useState } from "react";
import { clampStat, StatDefinition } from "@/lib/stats";

type StatCalculatorProps = {
  definition: StatDefinition;
};

export function StatCalculator({ definition }: StatCalculatorProps) {
  const initialValues = Object.fromEntries(
    definition.inputs.map((input) => [input.key, input.defaultValue])
  );

  const [values, setValues] = useState<Record<string, number>>(initialValues);
  const [adjusted, setAdjusted] = useState<Record<string, boolean>>({});

  const exact = definition.inputs.reduce(
    (total, input) => total + clampStat(values[input.key] ?? input.defaultValue) * input.weight,
    0
  );

  const sorted = [...definition.inputs].sort((a, b) => b.weight - a.weight);

  function handleChange(key: string, nextValue: string) {
    setValues((current) => ({
      ...current,
      [key]: Number(nextValue)
    }));
  }

  function handleBlur(key: string, nextValue: string) {
    const sanitized = clampStat(Number(nextValue));
    setValues((current) => ({
      ...current,
      [key]: sanitized
    }));
    setAdjusted((current) => ({
      ...current,
      [key]: String(nextValue) !== String(sanitized)
    }));
  }

  function resetValues() {
    setValues(initialValues);
    setAdjusted({});
  }

  return (
    <div className="page-grid">
      <section className="panel">
        <div className="section-head">
          <div>
            <h2>Calculateur {definition.code}</h2>
            <p className="muted">
              Modifie chaque sous-stat et observe immédiatement la note exacte et la note arrondie.
            </p>
          </div>
          <button className="reset-button" type="button" onClick={resetValues}>
            Réinitialiser
          </button>
        </div>

        <div className="formula-box">
          <div className="small-label">Formule</div>
          <code>{definition.formulaLabel}</code>
        </div>

        <div className="summary-card" style={{ marginTop: 20 }}>
          <div>
            <h3>Résultat calculé</h3>
            <div className="summary-score">
              <strong>{exact.toFixed(2)}</strong>
              <span className="small-label">Valeur exacte</span>
            </div>
            <p className="muted">Note arrondie: {Math.round(exact)}</p>
          </div>
          <div className="pill-stack">
            <div className="summary-pill">
              <span className="muted">Stat la plus forte</span>
              <strong>{sorted[0].label}</strong>
            </div>
            <div className="summary-pill">
              <span className="muted">Impact de +1 point</span>
              <strong>+{sorted[0].weight.toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <div className="input-grid">
          {definition.inputs.map((input) => (
            <div className="input-row" key={input.key}>
              <label htmlFor={input.key}>
                {input.label} ({input.short})
              </label>
              <input
                id={input.key}
                type="number"
                min={0}
                max={99}
                value={String(values[input.key] ?? input.defaultValue)}
                className={adjusted[input.key] ? "is-adjusted" : undefined}
                onChange={(event) => handleChange(input.key, event.target.value)}
                onBlur={(event) => handleBlur(input.key, event.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="stat-grid">
        <article className="card span-5">
          <h2>Correspondance</h2>
          <div className="legend-list">
            {definition.inputs.map((input) => (
              <div className="legend-item" key={input.key}>
                <span className="tag">{input.short}</span>
                <span className="name">{input.label}</span>
                <span className="weight">{Math.round(input.weight * 100)} %</span>
              </div>
            ))}
          </div>
        </article>

        <article className="card span-7">
          <h2>Importance de chaque stat</h2>
          <div className="impact-list">
            {sorted.map((input, index) => (
              <div className="impact-item" key={input.key}>
                <span className={index === 0 ? "highlight" : undefined}>{input.label}</span>
                <span className="weight">{Math.round(input.weight * 100)} %</span>
              </div>
            ))}
          </div>
          <p className="footer-note" style={{ marginTop: 18 }}>
            La sous-stat dominante ici est <strong>{sorted[0].label}</strong>, suivie de{" "}
            <strong>{sorted[1]?.label ?? sorted[0].label}</strong>.
          </p>
        </article>

        <article className="card span-12">
          <h2>Influence d&apos;un point supplémentaire</h2>
          <div className="impact-list">
            {sorted.map((input, index) => (
              <div className="impact-item" key={input.key}>
                <span className={index === 0 ? "highlight" : undefined}>+1 dans {input.label}</span>
                <span className="weight">+{input.weight.toFixed(2)} {definition.code}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
