type LogoProps = {
  size?: number;
};

// A marca do Filosofia Diária: um broto que nasce do chão.
// Uma ideia pequena que cresce um pouco a cada dia.
// Usa currentColor, então a cor acompanha o tema automaticamente.
function Logo({ size = 28 }: LogoProps) {
  return (
    <svg
      className="logo"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      {/* chão */}
      <path
        className="logo__ground"
        d="M6 27.5c3-1.6 6.3-2.4 10-2.4s7 .8 10 2.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* caule */}
      <path
        d="M16 25.5V14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* folha da esquerda */}
      <path
        d="M16 19.5c-5.4 0-9-3.4-9-9 5.4 0 9 3.4 9 9Z"
        fill="currentColor"
        opacity="0.75"
      />

      {/* folha da direita */}
      <path
        d="M16 15c0-6 3.8-10 10-10 0 6-3.8 10-10 10Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default Logo;
