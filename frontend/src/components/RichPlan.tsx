import { useEffect, useRef, useState } from "react";
import { BlocksAvatar } from "@winkfold/avatars/blocks";
import type { Opportunity } from "../types";

const money = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

/** Anima un número desde su valor anterior hasta el nuevo. */
function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    const start = performance.now();
    const initial = from.current;
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = initial + (target - initial) * eased;
      from.current = current;
      setValue(current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

export function RichPlan({ opportunities }: { opportunities: Opportunity[] }) {
  const buy = opportunities.find((o) => o.accion === "Comprar");
  const sell = opportunities.find((o) => o.accion === "Vender");
  const [dollars, setDollars] = useState(1000);

  const profit = buy && sell ? dollars * (sell.compra - buy.venta) : 0;
  const animatedProfit = useCountUp(profit);

  if (!buy || !sell) {
    return (
      <section className="plan plan--empty">
        <BlocksAvatar name="Sillón" size={72} motion="always" colors="mono" />
        <h2>Hoy no hay jugada 😴</h2>
        <p>Ninguna casa paga más de lo que otra cobra. Quedate en el sillón y probá de nuevo más tarde.</p>
      </section>
    );
  }

  const perDollar = sell.compra - buy.venta;
  const roi = (perDollar / buy.venta) * 100;

  const steps = [
    {
      emoji: "🛒",
      text: (
        <>
          Andá a <strong>{buy.nombre}</strong> y comprá dólares a <strong>{money.format(buy.venta)}</strong> cada uno.
        </>
      )
    },
    {
      emoji: "🏃",
      text: (
        <>
          Corré (con cuidado) hasta <strong>{sell.nombre}</strong>.
        </>
      )
    },
    {
      emoji: "🚀",
      text: (
        <>
          Vendelos a <strong>{money.format(sell.compra)}</strong> cada uno.
        </>
      )
    },
    {
      emoji: "🤑",
      text: (
        <>
          Te quedan <strong>{money.format(perDollar)}</strong> de ganancia por dólar ({roi.toFixed(2)}%).
        </>
      )
    }
  ];

  return (
    <section className="plan">
      <div className="plan__header">
        <BlocksAvatar name="Millonario" size={84} shape="squircle" motion="always" interactive colors="sunny" />
        <div>
          <h2>Tu plan para hacerte rico 🎩</h2>
          <p>
            Comprar en <strong>{buy.nombre}</strong>, vender en <strong>{sell.nombre}</strong>.
          </p>
        </div>
      </div>

      <ol className="plan__steps">
        {steps.map((step, i) => (
          <li key={i} style={{ animationDelay: `${i * 0.25}s` }}>
            <span className="plan__emoji">{step.emoji}</span>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>

      <div className="plan__sim">
        <label htmlFor="dollars">
          ¿Cuántos dólares movés? <strong>US$ {dollars.toLocaleString("es-AR")}</strong>
        </label>
        <input
          id="dollars"
          type="range"
          min={100}
          max={10000}
          step={100}
          value={dollars}
          onChange={(e) => setDollars(Number(e.target.value))}
        />
        <p className="plan__profit">
          Ganarías{" "}
          <span className="fire">
            <i className="fire__flame fire__flame--left" aria-hidden>
              🔥
            </i>
            <span className="fire__number">{money.format(animatedProfit)}</span>
            <i className="fire__flame fire__flame--right" aria-hidden>
              🔥
            </i>
          </span>
        </p>
      </div>

      <p className="plan__disclaimer">
        🎮 Esto es un juego de prototipo: no incluye comisiones, límites ni impuestos, y las cotizaciones cambian.
        No es consejo financiero.
      </p>
    </section>
  );
}
