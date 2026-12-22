import { useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, saveOpportunity, searchOpportunities } from "../api";
import { BlobsPlaceholder } from "../components/BlobsPlaceholder";
import { CoinRain } from "../components/CoinRain";
import { ErrorBanner } from "../components/ErrorBanner";
import { OpportunityCard } from "../components/OpportunityCard";
import { RichPlan } from "../components/RichPlan";
import { SearchingScene } from "../components/SearchingScene";
import type { Opportunity } from "../types";

// La API responde en ~300 ms: mantenemos la animación un mínimo para disfrutarla.
const MIN_SEARCH_MS = 2200;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function SearchPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchCount, setSearchCount] = useState(0);
  const [error, setError] = useState<ApiError | null>(null);
  const [savedCasas, setSavedCasas] = useState<Set<string>>(new Set());
  const [savingCasas, setSavingCasas] = useState<Set<string>>(new Set());

  async function handleSearch() {
    setOpportunities([]); // limpia las cards: se deja el espacio para las nuevas
    setSavedCasas(new Set());
    setSearching(true);
    setError(null);
    try {
      const [result] = await Promise.all([searchOpportunities(), sleep(MIN_SEARCH_MS)]);
      setOpportunities(result);
      setSearchCount((n) => n + 1);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setSearching(false);
    }
  }

  async function handleSave(opportunity: Opportunity) {
    setSavingCasas((prev) => new Set(prev).add(opportunity.casa));
    setError(null);
    try {
      await saveOpportunity(opportunity);
      setSavedCasas((prev) => new Set(prev).add(opportunity.casa));
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setSavingCasas((prev) => {
        const next = new Set(prev);
        next.delete(opportunity.casa);
        return next;
      });
    }
  }

  const hasData = opportunities.length > 0;

  return (
    <>
      <div className="actions">
        <button className="cta" onClick={handleSearch} disabled={searching}>
          {searching ? "Buscando…" : "🔍 ¡Buscar oportunidades!"}
        </button>
        <Link className="cta cta--secondary" to="/guardadas">
          📂 Ver guardadas
        </Link>
      </div>

      {error && <ErrorBanner error={error} />}

      {!searching && searchCount > 0 && hasData && <CoinRain key={searchCount} />}

      <div className="results">
        {searching && <SearchingScene />}

        {!searching && !hasData && !error && (
          <BlobsPlaceholder>
            Tocá <strong>“Buscar oportunidades”</strong> para traerlas.
          </BlobsPlaceholder>
        )}

        {!searching && hasData && (
          <>
            <p className="source" key={`src-${searchCount}`}>
              ✨ Recién buscadas en dolarapi.com. ¡Guardá las que te gusten!
            </p>
            <section className="grid" key={searchCount}>
              {opportunities.map((o, i) => (
                <OpportunityCard
                  key={o.casa}
                  opportunity={o}
                  index={i}
                  saved={savedCasas.has(o.casa)}
                  saving={savingCasas.has(o.casa)}
                  onSave={handleSave}
                />
              ))}
            </section>
          </>
        )}
      </div>

      {!searching && hasData && <RichPlan key={searchCount} opportunities={opportunities} />}
    </>
  );
}
