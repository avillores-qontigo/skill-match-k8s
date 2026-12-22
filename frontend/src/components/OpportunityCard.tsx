import { DoodlesAvatar } from "@winkfold/avatars/doodles";
import type { Opportunity, OpportunityAction } from "../types";

const money = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 2
});

const ACTION_UI: Record<OpportunityAction, { label: string; emoji: string; className: string }> = {
  Comprar: { label: "Comprar", emoji: "🛒", className: "buy" },
  Vender: { label: "Vender", emoji: "🚀", className: "sell" },
  Mantener: { label: "Mantener", emoji: "😴", className: "hold" }
};

interface Props {
  opportunity: Opportunity;
  index: number;
  saved: boolean;
  saving: boolean;
  onSave?: (opportunity: Opportunity) => void;
}

export function OpportunityCard({ opportunity: o, index, saved, saving, onSave }: Props) {
  const ui = ACTION_UI[o.accion];
  const active = o.accion !== "Mantener";

  return (
    <article className={`card card--${ui.className}`} style={{ animationDelay: `${index * 0.12}s` }}>
      <div className="card__avatar">
        <DoodlesAvatar
          name={o.casa}
          size={88}
          shape="circle"
          colors="vivid"
          interactive
          motion={active ? "always" : "hover"}
          title={o.nombre}
        />
      </div>

      <h2 className="card__title">{o.nombre}</h2>
      <span className={`badge badge--${ui.className}`}>
        {ui.emoji} {ui.label}
      </span>

      <dl className="card__prices">
        <div>
          <dt>Compra</dt>
          <dd>{money.format(o.compra)}</dd>
        </div>
        <div>
          <dt>Venta</dt>
          <dd>{money.format(o.venta)}</dd>
        </div>
        <div>
          <dt>Spread</dt>
          <dd>
            {money.format(o.spread)} <small>({o.spreadPercent}%)</small>
          </dd>
        </div>
      </dl>

      {active && (
        <p className="card__profit">
          Ganancia teórica: <strong>{money.format(o.gananciaPorDolar)}</strong> por dólar
        </p>
      )}

      {onSave ? (
        <button
          className={`save ${saved ? "save--done" : ""}`}
          onClick={() => onSave(o)}
          disabled={saved || saving}
        >
          {saved ? "✅ Guardada" : saving ? "Guardando…" : "💾 Guardar"}
        </button>
      ) : (
        <span className="save save--done">✅ Guardada</span>
      )}

      <footer className="card__date">
        Actualizado {new Date(o.fechaActualizacion).toLocaleString("es-AR")}
      </footer>
    </article>
  );
}
