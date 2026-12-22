import { useCallback, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import Home from "./pages/Home";
import Favorites from "./pages/Favorites";
import Explore from "./pages/Explore";
import PhilosophyPage from "./pages/PhilosophyPage";
import Profile from "./pages/Profile";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import EsqueciSenha from "./pages/EsqueciSenha";
import RedefinirSenha from "./pages/RedefinirSenha";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import Toast from "./components/Toast";
import ConviteConta from "./components/ConviteConta";
import ScrollToTop from "./components/ScrollToTop";
import { useAuth } from "./hooks/useAuth";
import { useDispensadas } from "./hooks/useDispensadas";
import { useFavorites } from "./hooks/useFavorites";
import { usePhilosophies } from "./hooks/usePhilosophies";
import { useTheme } from "./hooks/useTheme";
import type { Philosophy } from "./types/philosophy";
import type { ToastData } from "./types/toast";
import type { Usuario } from "./types/usuario";
import { mensagemDeErro } from "./services/api";
import { conviteJaVisto, marcarConviteVisto } from "./services/conviteStorage";

import "./App.css";

// Fica dentro do BrowserRouter para poder usar o useNavigate.
// Nas duas escolhas o favorito é salvo (no navegador); quem cria a conta
// leva esse favorito junto, porque no login o navegador é importado.
function ConviteFavorito({
  onFavoritar,
  onFechar,
}: {
  onFavoritar: () => void;
  onFechar: () => void;
}) {
  const navigate = useNavigate();

  function escolher(criarConta: boolean) {
    marcarConviteVisto();
    onFechar();
    onFavoritar();

    if (criarConta) {
      navigate("/entrar", { state: { de: "/favoritos", modo: "cadastrar" } });
    }
  }

  return (
    <ConviteConta
      onCriarConta={() => escolher(true)}
      onConvidado={() => escolher(false)}
    />
  );
}

function App() {
  const { auth, entrar, cadastrar, entrarComGoogle, redefinirSenha, sair } = useAuth();
  const { favoritos, sincronizando, isFavorito, adicionar, remover } = useFavorites(auth);
  const { dispensadas, dispensar, recuperar, recuperarTodas } = useDispensadas();
  const { estado, tentarDeNovo } = usePhilosophies();
  const { tema, alternarTema } = useTheme();
  const [toast, setToast] = useState<ToastData | null>(null);
  // Filosofia que o visitante tentou favoritar enquanto o convite está aberto
  const [convite, setConvite] = useState<Philosophy | null>(null);

  // useCallback mantém a mesma função entre renderizações,
  // assim o timer do Toast não reinicia à toa.
  const fecharToast = useCallback(() => setToast(null), []);

  function mostrarToast(mensagem: string, tipo: ToastData["tipo"]) {
    setToast({ id: Date.now(), mensagem, tipo });
  }

  // Fica no App porque é usada por várias páginas, e todas precisam
  // mostrar o mesmo toast. No Explorar o aviso fica desligado: o cartão
  // saindo da tela já mostra o que aconteceu.
  // O coração muda na hora; se a API recusar, o hook desfaz a mudança
  // e aqui avisamos o que aconteceu.
  async function alternarFavorito(philosophy: Philosophy, comAviso = true) {
    // Primeiro favorito de quem não entrou: antes, pergunta se quer uma conta
    if (
      auth.status === "anonimo" &&
      !isFavorito(philosophy.id) &&
      !conviteJaVisto()
    ) {
      setConvite(philosophy);
      return;
    }

    try {
      if (isFavorito(philosophy.id)) {
        const promessa = remover(philosophy.id);
        if (comAviso) mostrarToast(`${philosophy.titulo} saiu dos favoritos`, "neutro");
        await promessa;
      } else {
        const promessa = adicionar(philosophy.id);
        if (comAviso) mostrarToast(`${philosophy.titulo} foi para os favoritos`, "sucesso");
        await promessa;
      }
    } catch (erro) {
      mostrarToast(`Não deu para salvar: ${mensagemDeErro(erro)}`, "neutro");
    }
  }

  function darBoasVindas(usuario: Usuario) {
    mostrarToast(`Olá, ${usuario.nome.split(" ")[0]}! Seus favoritos agora ficam na conta.`, "sucesso");
  }

  async function sairDaConta() {
    await sair();
    mostrarToast("Você saiu da sua conta", "neutro");
  }

  // Depois que a API responde, a navbar conta só os favoritos que
  // ainda existem na coleção, para bater com a página de Favoritos.
  // Enquanto carrega (ou se der erro), mostra o que está salvo.
  let totalFavoritos = favoritos.length;

  if (estado.status === "pronto") {
    const idsValidos = new Set(estado.filosofias.map((philosophy) => philosophy.id));
    totalFavoritos = favoritos.filter((id) => idsValidos.has(id)).length;
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar
        totalFavoritos={totalFavoritos}
        tema={tema}
        onToggleTema={alternarTema}
        auth={auth}
        onSair={sairDaConta}
      />

      <BottomNav totalFavoritos={totalFavoritos} />

      {toast && <Toast key={toast.id} toast={toast} onClose={fecharToast} />}

      {convite && (
        <ConviteFavorito
          onFavoritar={() => alternarFavorito(convite)}
          onFechar={() => setConvite(null)}
        />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <Home
              estado={estado}
              onRetry={tentarDeNovo}
              isFavorito={isFavorito}
              onToggleFavorito={alternarFavorito}
            />
          }
        />

        <Route
          path="/favoritos"
          element={
            <Favorites
              estado={estado}
              onRetry={tentarDeNovo}
              favoritos={favoritos}
              sincronizando={sincronizando}
              onToggleFavorito={alternarFavorito}
              logado={auth.status === "logado"}
            />
          }
        />

        <Route
          path="/explorar"
          element={
            <Explore
              estado={estado}
              onRetry={tentarDeNovo}
              favoritos={favoritos}
              sincronizando={sincronizando}
              dispensadas={dispensadas}
              onToggleFavorito={(philosophy) => alternarFavorito(philosophy, false)}
              onDispensar={dispensar}
              onRecuperar={recuperar}
              onRecuperarTodas={recuperarTodas}
            />
          }
        />

        <Route
          path="/filosofia/:id"
          element={
            <PhilosophyPage
              estado={estado}
              onRetry={tentarDeNovo}
              isFavorito={isFavorito}
              onToggleFavorito={alternarFavorito}
              dispensadas={dispensadas}
            />
          }
        />

        <Route
          path="/perfil"
          element={
            <Profile
              auth={auth}
              onSair={sairDaConta}
              tema={tema}
              onToggleTema={alternarTema}
            />
          }
        />

        <Route path="/sobre" element={<About />} />

        <Route path="/privacidade" element={<Privacy />} />

        <Route
          path="/entrar"
          element={
            <Login
              auth={auth}
              onEntrar={entrar}
              onCadastrar={cadastrar}
              onEntrarComGoogle={entrarComGoogle}
              onBoasVindas={darBoasVindas}
            />
          }
        />

        <Route path="/esqueci-senha" element={<EsqueciSenha />} />

        <Route
          path="/redefinir-senha"
          element={
            <RedefinirSenha
              onRedefinir={redefinirSenha}
              onPronto={(usuario) =>
                mostrarToast(`Senha nova salva. Bem-vindo de volta, ${usuario.nome.split(" ")[0]}!`, "sucesso")
              }
            />
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
