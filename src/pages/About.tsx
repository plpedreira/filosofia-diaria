const funcionalidades = [
  "Uma filosofia nova a cada dia, com resumo e texto aprofundado",
  "Modo Explorar: arraste o cartão para a direita se gostou, para a esquerda se não",
  "Recomendações de filosofias parecidas com as que você gostou",
  "Favoritos salvos no navegador, que continuam lá depois de fechar a página",
  "Modo claro e escuro, com uma interface pensada para leitura em qualquer tela",
];

const tecnologias = [
  "React",
  "TypeScript",
  "Vite",
  "React Router",
  "CSS puro",
  "localStorage",
];

function About() {
  return (
    <div className="app">
      <main className="main about">
        <section>
          <span className="eyebrow">O projeto</span>

          <h1>Sobre o Filosofia Diária</h1>

          <p>
            O Filosofia Diária é um projeto criado com o objetivo de aproximar
            diferentes ideias e conceitos filosóficos do cotidiano. A proposta é
            apresentar uma filosofia por vez, permitindo que cada pessoa conheça
            seu significado, sua origem e diferentes formas de aplicar essas
            ideias no dia a dia.
          </p>

          <p>
            O projeto também busca transformar a filosofia em algo mais acessível,
            mostrando que conceitos desenvolvidos há séculos ainda podem ajudar
            na maneira como enxergamos nossas escolhas, desafios e experiências.
          </p>
        </section>

        <section>
          <h2>O que dá para fazer</h2>

          <ul className="feature-list">
            {funcionalidades.map((funcionalidade) => (
              <li key={funcionalidade}>{funcionalidade}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Como foi feito</h2>

          <p>
            Uma aplicação frontend construída do zero, com componentes
            reutilizáveis, rotas, estado compartilhado e persistência local. O
            próximo passo é uma API própria com Node.js, Fastify, Prisma e
            PostgreSQL, com contas de usuário e favoritos salvos na nuvem.
          </p>

          <ul className="tech-list">
            {tecnologias.map((tecnologia) => (
              <li key={tecnologia}>{tecnologia}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Sobre mim</h2>

          <p>
            Sou Pedro Lucas, formado em Ciência da Computação e estudante de
            desenvolvimento web. Criei o Filosofia Diária para aprender
            construindo algo de verdade: um site em React e TypeScript, com uma
            API em Node, banco Postgres e login, tudo publicado na nuvem. Cada
            parte do projeto foi uma chance de praticar e evoluir como
            desenvolvedor.
          </p>

          <div className="social-links">
            <a
              href="https://github.com/plpedreira"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>

            <a
              href="https://www.linkedin.com/in/pedro-lucas-araujo-pedreira-7b0b9b261/"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

export default About;
