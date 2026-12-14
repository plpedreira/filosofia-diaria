import type { Tema } from "../hooks/useTheme";

type ThemeToggleProps = {
  tema: Tema;
  onToggle: () => void;
};

function ThemeToggle({ tema, onToggle }: ThemeToggleProps) {
  const escuro = tema === "dark";
  const rotulo = escuro ? "Ativar modo claro" : "Ativar modo escuro";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={rotulo}
      title={rotulo}
    >
      {escuro ? (
        // Sol: aparece no modo escuro, para voltar ao claro
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
          </g>
        </svg>
      ) : (
        // Lua: aparece no modo claro, para ir ao escuro
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"
            fill="currentColor"
          />
        </svg>
      )}
    </button>
  );
}

export default ThemeToggle;
