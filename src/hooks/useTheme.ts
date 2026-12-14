import { useEffect, useState } from "react";

export type Tema = "light" | "dark";

const STORAGE_KEY = "filosofia-diaria:tema";

// O script no index.html já aplicou o tema antes do React carregar
// (para a página não "piscar" na cor errada). Aqui só lemos o que ele decidiu.
function temaInicial(): Tema {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function useTheme() {
  const [tema, setTema] = useState<Tema>(temaInicial);

  // Sempre que o tema muda, atualizamos o <html> e salvamos a escolha.
  useEffect(() => {
    document.documentElement.dataset.theme = tema;

    try {
      localStorage.setItem(STORAGE_KEY, tema);
    } catch {
      // Sem localStorage: o tema vale só até fechar a página
    }
  }, [tema]);

  function alternarTema() {
    setTema((atual) => (atual === "dark" ? "light" : "dark"));
  }

  return { tema, alternarTema };
}
