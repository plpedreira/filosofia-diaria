# Filosofia Diária

Uma filosofia por dia, explicada com profundidade.

O **Filosofia Diária** é uma aplicação web de leitura e reflexão. Todo dia ela apresenta uma filosofia, corrente ou conceito (do estoicismo ao ubuntu, do imperativo categórico ao absurdismo), com um resumo curto e um texto mais completo sobre a origem da ideia, o que ela propõe e como ela aparece na vida comum. Você pode explorar a coleção inteira e guardar suas favoritas.

É também um projeto de portfólio, construído por etapas, com foco em código organizado, boa experiência de leitura e uma base pronta para evoluir para fullstack.

## Funcionalidades

- **Filosofia do dia:** muda automaticamente a cada dia do ano.
- **Exploração:** botão para ver outra filosofia e voltar para a de hoje.
- **Favoritos:** salve e remova filosofias. A lista fica guardada no navegador (localStorage) e continua lá depois de fechar a página.
- **Notificações:** um aviso discreto confirma quando algo é adicionado ou removido dos favoritos.
- **Página de favoritos:** lista compacta, com o texto completo recolhido e um estado vazio que orienta o primeiro uso.
- **Página Sobre:** a proposta do projeto e quem o desenvolve.
- **Página 404** para rotas que não existem.
- **Modo claro e escuro:** segue a preferência do sistema na primeira visita, e a escolha feita no botão da navbar fica salva.
- **Responsivo:** pensado para celular, tablet e desktop, com tipografia serifada confortável para leitura.
- **Coleção:** 30 filosofias, cada uma com cerca de 200 palavras em três parágrafos.

## Identidade visual

Inspirada na natureza e na experiência de ler um livro:

- **Modo claro** em tons de papel, musgo e argila; **modo escuro** como uma floresta à noite.
- **Fraunces** nos títulos e **Literata** nos textos longos, as duas do Google Fonts.
- **Logo:** um broto nascendo do chão, uma ideia pequena que cresce um pouco a cada dia.
- Contraste de cores dentro do padrão WCAG AA nos dois temas.

## Tecnologias

- React 19
- TypeScript
- Vite
- React Router
- CSS puro, com variáveis para o tema
- localStorage

Nenhuma biblioteca de UI ou de estado: tudo foi feito com React e CSS.

## Como rodar

Você precisa do Node.js 20.19+ ou 22.12+ (exigência do Vite 8).

```bash
npm install
npm run dev
```

Outros comandos:

```bash
npm run build    # gera a versão de produção em dist/
npm run preview  # serve a versão de produção localmente
npm run lint     # verifica o código com ESLint
```

## Estrutura

```
src/
├── components/
│   ├── Logo.tsx              # marca do projeto (SVG)
│   ├── Navbar.tsx            # navegação, contador de favoritos e tema
│   ├── ScrollToTop.tsx       # volta ao topo ao trocar de página
│   ├── ThemeToggle.tsx       # botão de modo claro/escuro
│   ├── PhilosophyCard.tsx    # card de uma filosofia (normal e compacto)
│   ├── PhilosophyCard.css
│   └── Toast.tsx             # notificação de favoritar e desfavoritar
├── data/
│   └── philosophies.ts       # coleção de filosofias
├── hooks/
│   ├── useFavorites.ts       # estado dos favoritos
│   └── useTheme.ts           # modo claro/escuro
├── pages/
│   ├── Home.tsx
│   ├── Favorites.tsx
│   ├── About.tsx
│   └── NotFound.tsx
├── services/
│   └── favoritesStorage.ts   # onde os favoritos são lidos e salvos
├── types/
│   ├── philosophy.ts
│   └── toast.ts
├── App.tsx                   # rotas e estado compartilhado
├── App.css                   # layout e estilos das páginas
├── index.css                 # temas claro e escuro (variáveis) e base
└── main.tsx
```

**Decisões que vale destacar:**

- Cada filosofia tem um `id` fixo (`"amor-fati"`), e os favoritos guardam esse id, não a posição no array. Assim, adicionar ou reordenar filosofias não bagunça os favoritos salvos.
- O acesso ao localStorage fica isolado em `services/favoritesStorage.ts`. Quando a API existir, só esse arquivo precisa mudar.
- As cores ficam em variáveis CSS no `index.css`. O modo escuro só redefine essas variáveis em `[data-theme="dark"]`, sem duplicar nenhum estilo.
- Um pequeno script no `index.html` aplica o tema antes de o React carregar, para a página não piscar na cor errada.

## Deploy

Como a navegação usa rotas no navegador (`/favoritos`, `/sobre`), o servidor precisa devolver o `index.html` para qualquer caminho, senão atualizar a página numa dessas rotas dá 404. O projeto já vem configurado para isso:

- **Vercel:** `vercel.json` reescreve qualquer caminho para `/index.html`.
- **Netlify:** `public/_redirects` (copiado para `dist/` no build) faz o mesmo com a linha `/* /index.html 200`.

## Backend (`filosofia-api/`)

A API do projeto fica na pasta [`filosofia-api`](filosofia-api), com README próprio explicando como rodar.

- Node.js, TypeScript e Fastify
- PostgreSQL com Prisma, rodando no Docker
- Filosofias guardadas no banco, com corrente, autor e um "saiba mais" puxado da Wikipedia em português
- Rotas: `/philosophies`, `/philosophies/today`, `/philosophies/:id` e `/philosophies/:id/saiba-mais`

## Próximos passos

- [x] API REST com Node.js, TypeScript e Fastify
- [x] Banco PostgreSQL com Prisma
- [x] Docker para o banco de dados
- [ ] Coleção com 365 filosofias, uma para cada dia do ano
- [ ] Cadastro, login e favoritos por usuário
- [ ] Frontend consumindo a API em vez dos dados estáticos
- [ ] Explicações com inteligência artificial

## Autor

Feito por **Pedro Lucas**.

- GitHub: [plpedreira](https://github.com/plpedreira)
- LinkedIn: [Pedro Lucas Araujo Pedreira](https://www.linkedin.com/in/pedro-lucas-araujo-pedreira-7b0b9b261/)

## Licença

Todos os direitos reservados. Veja o arquivo [LICENSE](LICENSE).
