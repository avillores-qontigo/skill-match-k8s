import { Link, Route, Routes } from "react-router-dom";
import { SavedPage } from "./pages/SavedPage";
import { SearchPage } from "./pages/SearchPage";

export default function App() {
  return (
    <main className="app">
      <header className="hero">
        <h1>
          <Link to="/" className="hero__title">
            Dólar <span>Oportunidades</span> <span className="hero__wiggle">💸</span>
          </Link>
        </h1>
        <p>Compará blue, oficial y bolsa, y dejá que la estrategia de juguete te diga qué hacer.</p>
      </header>

      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/guardadas" element={<SavedPage />} />
        <Route path="*" element={<SearchPage />} />
      </Routes>
    </main>
  );
}
