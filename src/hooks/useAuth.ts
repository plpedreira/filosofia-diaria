import { useCallback, useEffect, useState } from "react";
import * as api from "../services/api";
import type { Usuario } from "../types/usuario";

// Quem está usando o site agora:
// - "carregando": ainda perguntando para a API (só no primeiro instante)
// - "anonimo": ninguém logado, os favoritos ficam no navegador
// - "logado": favoritos ficam na conta
export type AuthState =
  | { status: "carregando" }
  | { status: "anonimo" }
  | { status: "logado"; usuario: Usuario };

// O login em si mora num cookie que o JavaScript não consegue ler
// (mais seguro). Por isso, ao abrir o site, perguntamos à API quem somos.
export function useAuth() {
  const [auth, setAuth] = useState<AuthState>({ status: "carregando" });

  useEffect(() => {
    const controle = new AbortController();

    api
      .buscarUsuarioAtual(controle.signal)
      .then((usuario) => setAuth({ status: "logado", usuario }))
      .catch(() => {
        if (controle.signal.aborted) return;

        // 401 (ninguém logado) ou API fora do ar: segue como visitante
        setAuth({ status: "anonimo" });
      });

    return () => controle.abort();
  }, []);

  // As três formas de entrar terminam igual: guardamos o usuário.
  // Se a API recusar, o erro sobe para a página mostrar a mensagem.
  const entrar = useCallback(async (email: string, senha: string) => {
    const usuario = await api.entrar(email, senha);
    setAuth({ status: "logado", usuario });
    return usuario;
  }, []);

  const cadastrar = useCallback(async (nome: string, email: string, senha: string) => {
    const usuario = await api.cadastrar(nome, email, senha);
    setAuth({ status: "logado", usuario });
    return usuario;
  }, []);

  const entrarComGoogle = useCallback(async (credential: string) => {
    const usuario = await api.entrarComGoogle(credential);
    setAuth({ status: "logado", usuario });
    return usuario;
  }, []);

  // Criar uma nova senha pelo link do e-mail também já deixa logado
  const redefinirSenha = useCallback(async (token: string, senha: string) => {
    const usuario = await api.redefinirSenha(token, senha);
    setAuth({ status: "logado", usuario });
    return usuario;
  }, []);

  const sair = useCallback(async () => {
    try {
      await api.sair();
    } finally {
      // Mesmo se a API falhar, a tela volta para o modo visitante
      setAuth({ status: "anonimo" });
    }
  }, []);

  return { auth, entrar, cadastrar, entrarComGoogle, redefinirSenha, sair };
}
