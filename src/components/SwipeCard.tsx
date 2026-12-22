import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import type { Philosophy } from "../types/philosophy";

export type Lado = "gostei" | "nao-gostei";

type SwipeCardProps = {
  philosophy: Philosophy;
  // Quando não é null, o cartão está voando para fora da tela
  saindo: Lado | null;
  onDecidir: (lado: Lado) => void;
};

// Quanto precisa arrastar para valer como escolha
const DISTANCIA_MINIMA = 90;
// ...ou um puxão curto e rápido (em pixels por milissegundo)
const VELOCIDADE_MINIMA = 0.5;
// Até aqui ainda é um toque, não um arrasto
const FOLGA_DO_TOQUE = 8;

function SwipeCard({ philosophy, saindo, onDecidir }: SwipeCardProps) {
  // Quantos pixels o cartão está fora do lugar
  const [dx, setDx] = useState(0);
  const [arrastando, setArrastando] = useState(false);

  // Onde e quando o dedo encostou. É uma ref porque mudar isso
  // não precisa redesenhar nada.
  const inicio = useRef<{ x: number; tempo: number } | null>(null);
  const arrastou = useRef(false);

  function aoEncostar(evento: PointerEvent<HTMLElement>) {
    // Ignora o segundo dedo e os outros botões do mouse
    // (as funções abaixo também só seguem o primeiro dedo)
    if (saindo || !evento.isPrimary || evento.button !== 0) return;

    inicio.current = { x: evento.clientX, tempo: evento.timeStamp };
    arrastou.current = false;
  }

  function aoMover(evento: PointerEvent<HTMLElement>) {
    if (!inicio.current || !evento.isPrimary) return;

    const distancia = evento.clientX - inicio.current.x;

    if (!arrastou.current) {
      if (Math.abs(distancia) < FOLGA_DO_TOQUE) return;

      arrastou.current = true;
      setArrastando(true);
      // Continua recebendo o movimento mesmo se o dedo sair do cartão
      evento.currentTarget.setPointerCapture(evento.pointerId);
    }

    setDx(distancia);
  }

  function aoSoltar(evento: PointerEvent<HTMLElement>) {
    if (!inicio.current || !evento.isPrimary) return;

    const distancia = evento.clientX - inicio.current.x;
    const velocidade =
      Math.abs(distancia) / Math.max(1, evento.timeStamp - inicio.current.tempo);

    const valeu =
      arrastou.current &&
      (Math.abs(distancia) > DISTANCIA_MINIMA ||
        (Math.abs(distancia) > 30 && velocidade > VELOCIDADE_MINIMA));

    voltarAoLugar();

    if (valeu) onDecidir(distancia > 0 ? "gostei" : "nao-gostei");
  }

  function voltarAoLugar() {
    inicio.current = null;
    setArrastando(false);
    setDx(0);
  }

  // O carimbo aparece aos poucos, conforme o cartão se aproxima da escolha
  const forca = Math.min(1, Math.abs(dx) / DISTANCIA_MINIMA);

  const classes = ["swipe-card"];
  if (arrastando) classes.push("swipe-card--arrastando");
  if (saindo) classes.push(`swipe-card--${saindo}`);

  const estilo = {
    "--dx": `${dx}px`,
    "--giro": `${dx / 18}deg`,
    "--gostei": dx > 0 ? forca : 0,
    "--nao-gostei": dx < 0 ? forca : 0,
  } as CSSProperties;

  return (
    <article
      className={classes.join(" ")}
      style={estilo}
      onPointerDown={aoEncostar}
      onPointerMove={aoMover}
      onPointerUp={aoSoltar}
      onPointerCancel={voltarAoLugar}
      // Sem isso o navegador tentaria "arrastar o link" com o mouse
      onDragStart={(evento) => evento.preventDefault()}
      // Soltar o dedo depois de arrastar não pode abrir a filosofia
      onClickCapture={(evento) => {
        if (arrastou.current) evento.preventDefault();
        arrastou.current = false;
      }}
    >
      <span className="swipe-card__stamp swipe-card__stamp--gostei" aria-hidden="true">
        Gostei
      </span>
      <span className="swipe-card__stamp swipe-card__stamp--nao-gostei" aria-hidden="true">
        Não gostei
      </span>

      <SwipeCardContent philosophy={philosophy} />

      {/* O link cobre o cartão inteiro (veja o ::after no CSS) */}
      <Link className="swipe-card__open" to={`/filosofia/${philosophy.id}`}>
        Ler completa
      </Link>
    </article>
  );
}

// Separado porque o cartão de trás mostra a mesma coisa, sem interação
export function SwipeCardContent({ philosophy }: { philosophy: Philosophy }) {
  return (
    <>
      <p className="swipe-card__meta">
        {philosophy.corrente}
        {philosophy.autor && ` · ${philosophy.autor}`}
      </p>
      <h2>{philosophy.titulo}</h2>
      <p className="swipe-card__resume">{philosophy.resumo}</p>
      {/* Vai o texto todo; o CSS mostra só o que couber no cartão */}
      <p className="swipe-card__text">{philosophy.texto}</p>
    </>
  );
}

export default SwipeCard;
