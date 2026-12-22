// Ícones do site, todos no mesmo traço (24x24, linha de 1.8).
// "cheio" pinta o ícone por dentro: é como mostramos a aba atual
// e o coração de uma filosofia favoritada.

type IconProps = {
  size?: number;
  cheio?: boolean;
};

function propsDoSvg(size: number, cheio = false) {
  return {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: cheio ? "currentColor" : "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    // Quem usa leitor de tela ouve o nome do botão, não o desenho
    "aria-hidden": true,
  } as const;
}

export function IconeCasa({ size = 26, cheio }: IconProps) {
  return (
    <svg {...propsDoSvg(size, cheio)}>
      <path d="M4 10.5 12 3.8l8 6.7v8.3a1.4 1.4 0 0 1-1.4 1.4H14.6v-5.4H9.4v5.4H5.4A1.4 1.4 0 0 1 4 18.8Z" />
    </svg>
  );
}

// Cartas empilhadas: o Explorar é um monte de cartões para arrastar
export function IconeCartas({ size = 26, cheio }: IconProps) {
  return (
    <svg {...propsDoSvg(size)}>
      <path d="m7.2 6.2-2.6.7a1.7 1.7 0 0 0-1.2 2.1l2.4 9a1.7 1.7 0 0 0 1.3 1.2" />
      <rect
        x="9"
        y="3.8"
        width="11.4"
        height="16.4"
        rx="2"
        fill={cheio ? "currentColor" : "none"}
      />
    </svg>
  );
}

export function IconeCoracao({ size = 26, cheio }: IconProps) {
  return (
    <svg {...propsDoSvg(size, cheio)}>
      <path d="M12 20.3S3.6 15.4 3.6 9.3A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.4 2.9c0 6.1-8.4 11-8.4 11Z" />
    </svg>
  );
}

export function IconePessoa({ size = 26, cheio }: IconProps) {
  return (
    <svg {...propsDoSvg(size, cheio)}>
      <circle cx="12" cy="8" r="4.1" />
      <path d="M4.4 20.2a7.6 7.6 0 0 1 15.2 0Z" />
    </svg>
  );
}

export function IconeX({ size = 26 }: IconProps) {
  return (
    <svg {...propsDoSvg(size)}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function IconeDesfazer({ size = 22 }: IconProps) {
  return (
    <svg {...propsDoSvg(size)}>
      <path d="M8.5 4.5 4 9l4.5 4.5" />
      <path d="M4 9h10a5.5 5.5 0 0 1 0 11h-3" />
    </svg>
  );
}

export function IconeVoltar({ size = 22 }: IconProps) {
  return (
    <svg {...propsDoSvg(size)}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}
