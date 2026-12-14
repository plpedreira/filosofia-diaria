import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="app">
      <main className="main">
        <div className="empty-state">
          <span aria-hidden="true">?</span>

          <h2>Página não encontrada</h2>

          <p>
            Sócrates dizia que só sabia que nada sabia. Nós sabemos pelo menos
            uma coisa: esta página não existe.
          </p>

          <Link to="/">Voltar para o início</Link>
        </div>
      </main>
    </div>
  );
}

export default NotFound;
