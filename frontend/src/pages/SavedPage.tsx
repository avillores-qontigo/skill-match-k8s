import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, getOpportunities } from "../api";
import { BlobsPlaceholder } from "../components/BlobsPlaceholder";
import { ErrorBanner } from "../components/ErrorBanner";
import { OpportunityCard } from "../components/OpportunityCard";
import type { Opportunity } from "../types";

export function SavedPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [loadCount, setLoadCount] = useState(0);

  const load = useCallback(async () => {
    setOpportunities([]);
    setLoading(true);
    setError(null);
    try {
      setOpportunities(await getOpportunities());
      setLoadCount((n) => n + 1);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <div className="actions">
        <Link className="cta" to="/">
          ⬅️ Volver a buscar
        </Link>
        <button className="cta cta--secondary" onClick={() => void load()} disabled={loading}>
          🔄 Recargar
        </button>
      </div>

      <h2 className="page-title">📂 Oportunidades guardadas</h2>

      {error && <ErrorBanner error={error} />}

      <div className="results">
        {loading && <p className="hint">Cargando lo guardado…</p>}

        {!loading && !error && opportunities.length === 0 && (
          <BlobsPlaceholder>
            Buscá oportunidades y tocá <strong>“Guardar”</strong> en las que te gusten.
          </BlobsPlaceholder>
        )}

        {!loading && opportunities.length > 0 && (
          <section className="grid" key={loadCount}>
            {opportunities.map((o, i) => (
              <OpportunityCard key={o.casa} opportunity={o} index={i} saved saving={false} />
            ))}
          </section>
        )}
      </div>
    </>
  );
}
