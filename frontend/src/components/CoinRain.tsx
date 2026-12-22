const COINS = ["💸", "💵", "🪙", "💰", "🤑"];

/** Lluvia de monedas en CSS puro. Se monta de nuevo (key) en cada búsqueda exitosa. */
export function CoinRain() {
  return (
    <div className="coins" aria-hidden>
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          className="coins__coin"
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i % 9) * 0.12}s`,
            animationDuration: `${1.8 + (i % 5) * 0.35}s`,
            fontSize: `${1.2 + (i % 4) * 0.5}rem`
          }}
        >
          {COINS[i % COINS.length]}
        </span>
      ))}
    </div>
  );
}
