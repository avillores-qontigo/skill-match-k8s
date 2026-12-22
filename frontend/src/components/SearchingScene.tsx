import { useEffect, useState } from "react";
import { PixelsAvatar } from "@winkfold/avatars/pixels";

const MESSAGES = [
  "Preguntándole al arbolito…",
  "Espiando la cueva de la City…",
  "Contando billetes (dos veces)…",
  "Negociando con el cuevero…",
  "Calculando el spread…",
  "Olfateando oportunidades…"
];

const DETECTIVES = ["Sherlock", "Moneda", "Cuevero", "Arbolito", "Billete"];

export function SearchingScene() {
  const [message, setMessage] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setMessage((m) => (m + 1) % MESSAGES.length), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="scene" role="status" aria-live="polite">
      <div className="scene__stage">
        {DETECTIVES.map((name, i) => (
          <div key={name} className="scene__hopper" style={{ animationDelay: `${i * 0.12}s` }}>
            <PixelsAvatar name={name} size={64} shape="squircle" motion="always" colors="candy" />
          </div>
        ))}
        <span className="scene__magnifier" aria-hidden>
          🔍
        </span>
      </div>
      <p className="scene__text" key={message}>
        {MESSAGES[message]}
      </p>
    </div>
  );
}
