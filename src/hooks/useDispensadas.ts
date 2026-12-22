import { useEffect, useState } from "react";
import {
  carregarDispensadas,
  salvarDispensadas,
} from "../services/dispensadasStorage";

// As "não gostei" do Explorar: elas somem do monte de cartões
// e não aparecem nas recomendações.
export function useDispensadas() {
  const [dispensadas, setDispensadas] = useState<string[]>(carregarDispensadas);

  useEffect(() => salvarDispensadas(dispensadas), [dispensadas]);

  function dispensar(id: string) {
    setDispensadas((atual) => (atual.includes(id) ? atual : [...atual, id]));
  }

  function recuperar(id: string) {
    setDispensadas((atual) => atual.filter((outro) => outro !== id));
  }

  function recuperarTodas() {
    setDispensadas([]);
  }

  return { dispensadas, dispensar, recuperar, recuperarTodas };
}
