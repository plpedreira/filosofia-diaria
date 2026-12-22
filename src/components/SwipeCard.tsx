import { useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import type { Philosophy } from "../types/philosophy";

export type Lado = "gostei" | "nao-gostei";

// Onde o cartão está no monte. O mesmo cartão passa por todas: espera atrás,
// vem para a frente e sai por um lado. Como é sempre o mesmo elemento na tela,
// o CSS consegue animar de uma situação para a outra sem pulos.
export type Situacao =
  | { tipo: "atras" }
  | { tipo: "frente" }
  // arremessado: saiu com o dedo (já vinha em movimento), não pelo botão
  | { tipo: "saindo"; lado: Lado; arremessado: boolean };

type SwipeCardProps = {
  philosophy: Philosophy;
  situacao: Situacao;
  // Só para o cartão de trás: de 0 a 1, quanto ele já subiu
  // enquanto o da frente é arrastado
  subida?: number;
  // Desfazer: de que lado o cartão volta
  voltandoDe?: Lado | null;
  onArrastar?: (forca: number) => void;
  onDecidir?: (lado: Lado) => void;
};

// Quanto precisa arrastar para valer como escolha
const DISTANCIA_MINIMA = 90;
// ...ou um puxão curto e rápido (em pixels por milissegundo)
const VELOCIDADE_MINIMA = 0.5;
// Até aqui ainda é um toque, não um arrasto
const FOLGA_DO_TOQUE = 8;

function SwipeCard({
  philosophy,
  situacao,
  subida = 0,
  voltandoDe = null,
  onArrastar,
  onDecidir,
}: SwipeCardProps) {
  const naFrente = situacao.tipo === "frente";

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
    if (!naFrente || !evento.isPrimary || evento.button !== 0) return;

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
    onArrastar?.(Math.min(1, Math.abs(distancia) / DISTANCIA_MINIMA));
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

    if (valeu) onDecidir?.(distancia > 0 ? "gostei" : "nao-gostei");
  }

  function voltarAoLugar() {
    inicio.current = null;
    setArrastando(false);
    setDx(0);
    onArrastar?.(0);
  }

  const classes = ["swipe-card", `swipe-card--${situacao.tipo}`];
  if (arrastando || subida > 0) classes.push("swipe-card--seguindo");
  if (situacao.tipo === "saindo" && situacao.arremessado) {
    classes.push("swipe-card--arremessado");
  }
  if (voltandoDe) classes.push(`swipe-card--volta-${voltandoDe}`);

  // O carimbo aparece aos poucos, conforme o cartão se aproxima da escolha
  function forcaDoCarimbo(lado: Lado) {
    if (situacao.tipo === "saindo") return situacao.lado === lado ? 1 : 0;

    const paraEsteLado = lado === "gostei" ? dx : -dx;
    return Math.min(1, Math.max(0, paraEsteLado / DISTANCIA_MINIMA));
  }

  return (
    <article
      className={classes.join(" ")}
      style={{ transform: posicao(situacao, dx, subida) }}
      // Só o cartão da frente recebe toque, teclado e leitor de tela
      inert={!naFrente}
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
      <span
        className="swipe-card__stamp swipe-card__stamp--gostei"
        style={{ opacity: forcaDoCarimbo("gostei") }}
        aria-hidden="true"
      >
        Gostei
      </span>
      <span
        className="swipe-card__stamp swipe-card__stamp--nao-gostei"
        style={{ opacity: forcaDoCarimbo("nao-gostei") }}
        aria-hidden="true"
      >
        Não gostei
      </span>

      <p className="swipe-card__meta">
        {philosophy.corrente}
        {philosophy.autor && ` · ${philosophy.autor}`}
      </p>
      <h2>{philosophy.titulo}</h2>
      <p className="swipe-card__resume">{philosophy.resumo}</p>
      {/* Vai o texto todo; o CSS mostra só o que couber no cartão */}
      <p className="swipe-card__text">{philosophy.texto}</p>

      {/* O link cobre o cartão inteiro (veja o ::after no CSS) */}
      <Link className="swipe-card__open" to={`/filosofia/${philosophy.id}`}>
        Ler completa
      </Link>
    </article>
  );
}

// Onde desenhar o cartão em cada situação
function posicao(situacao: Situacao, dx: number, subida: number) {
  if (situacao.tipo === "atras") {
    return `translateY(${14 * (1 - subida)}px) scale(${0.94 + 0.06 * subida})`;
  }

  if (situacao.tipo === "saindo") {
    // Meia tela mais o próprio cartão: sai inteiro em qualquer tamanho de tela
    return situacao.lado === "gostei"
      ? "translateX(calc(50vw + 70%)) rotate(20deg)"
      : "translateX(calc(-50vw - 70%)) rotate(-20deg)";
  }

  return `translateX(${dx}px) rotate(${dx / 18}deg)`;
}

export default SwipeCard;
