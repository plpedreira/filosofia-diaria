import { useState } from "react";
import PhilosophyCard from "../components/PhilosophyCard";
import philosophies from "../data/philosophies";
import type { Philosophy } from "../types/philosophy";

type HomeProps = {
  isFavorito: (id: string) => boolean;
  onToggleFavorito: (philosophy: Philosophy) => void;
};

// Retorna o dia do ano (1 a 366). Com o dia do mês, a sequência
// se repetia todo mês; com o dia do ano, ela percorre toda a coleção.
function diaDoAno(data: Date) {
  const inicioDoAno = new Date(data.getFullYear(), 0, 0);
  const diferenca = data.getTime() - inicioDoAno.getTime();
  const umDia = 1000 * 60 * 60 * 24;

  return Math.floor(diferenca / umDia);
}

const indiceDeHoje = diaDoAno(new Date()) % philosophies.length;

// Ex.: "Segunda-feira, 14 de dezembro"
function formatarDataDeHoje() {
  const texto = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function Home({ isFavorito, onToggleFavorito }: HomeProps) {
  const [indice, setIndice] = useState(indiceDeHoje);

  const filosofiaAtual = philosophies[indice];
  const estaFavoritada = isFavorito(filosofiaAtual.id);
  const ehAFilosofiaDeHoje = indice === indiceDeHoje;

  // Ao trocar de filosofia, volta ao topo para começar a leitura do início
  function irParaTopo() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function proximaFilosofia() {
    setIndice((indiceAtual) => (indiceAtual + 1) % philosophies.length);
    irParaTopo();
  }

  function voltarParaHoje() {
    setIndice(indiceDeHoje);
    irParaTopo();
  }

  return (
    <div className="app">
      <header className="header">
        <span className="header__date">{formatarDataDeHoje()}</span>
        <h1>Filosofia Diária</h1>
        <p>Uma reflexão para cada dia.</p>
      </header>

      <main className="main">
        <section className="daily-philosophy">
          <PhilosophyCard
            philosophy={filosofiaAtual}
            tag={ehAFilosofiaDeHoje ? "Filosofia de hoje" : "Explorando"}
          />

          <div className="actions">
            <button type="button" onClick={proximaFilosofia}>
              Outra filosofia
            </button>

            <button
              type="button"
              className="favorite-button"
              onClick={() => onToggleFavorito(filosofiaAtual)}
              aria-pressed={estaFavoritada}
            >
              {estaFavoritada ? "♥ Desfavoritar" : "♡ Favoritar"}
            </button>
          </div>

          {!ehAFilosofiaDeHoje && (
            <button
              type="button"
              className="link-button"
              onClick={voltarParaHoje}
            >
              ← Voltar para a filosofia de hoje
            </button>
          )}
        </section>
      </main>
    </div>
  );
}

export default Home;
