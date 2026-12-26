<div align="center">

<img src="public/favicon.svg" alt="Logo do Filodly: um broto nascendo do chão" width="96" />

# Filodly

**Uma filosofia por dia, explicada com profundidade.**

[**Abrir o site**](https://filodly.vercel.app) · [Funcionalidades](#funcionalidades) · [Por dentro](#por-dentro) · [Como rodar](#como-rodar) · [API](filosofia-api)

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?logo=vite&logoColor=white)
![Fastify](https://img.shields.io/badge/Fastify-000000?logo=fastify&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

</div>

Do estoicismo ao ubuntu, do imperativo categórico ao absurdismo: todo dia o Filodly apresenta uma ideia diferente. Cada uma tem um resumo de uma frase e um texto que conta de onde ela veio, o que propõe e como aparece na vida comum.

São **365 filosofias**, uma para cada dia do ano. É um projeto fullstack: site em React, API própria em Fastify e banco PostgreSQL.

> A API usa um plano gratuito e dorme quando ninguém acessa. Se a primeira visita demorar uns 30 segundos, é ela acordando.

## Funcionalidades

- **Filosofia do dia:** a mesma para todo mundo, e muda à meia-noite de Brasília.
- **Explorar:** um monte de cartões para arrastar. Para a direita vai para os favoritos, para a esquerda sai da frente, e dá para desfazer.
- **Relacionadas:** no fim de cada filosofia, outras quatro com ideias parecidas.
- **Favoritos com ou sem conta:** sem conta, ficam no navegador. Ao entrar, vão junto para a conta e aparecem em qualquer aparelho.
- **Conta:** entre com e-mail e senha ou com o Google.
- **Saiba mais:** resumo do artigo da Wikipedia em português, buscado só quando você pede.
- **Instalável (PWA):** dá para colocar na tela inicial do celular, com menu próprio de aplicativo.
- **Modo claro e escuro:** segue o sistema na primeira visita e depois lembra a sua escolha.

## Por dentro

```mermaid
flowchart LR
    N[Navegador<br/>React + Vite] -->|/api| V[Vercel]
    V -->|repassa| A[API Fastify<br/>Render]
    A -->|Prisma| B[(PostgreSQL<br/>Neon)]
    A --> W[Wikipedia]
    A --> E[Brevo<br/>e-mails]
```

| Parte | Tecnologias |
| --- | --- |
| Site | React 19, TypeScript, Vite, React Router, CSS puro |
| API | Node.js, TypeScript, Fastify, Prisma |
| Banco | PostgreSQL (Docker no desenvolvimento, Neon em produção) |
| Hospedagem | Vercel (site) e Render (API) |

Nenhuma biblioteca de interface, de estado ou de gestos. O arrastar dos cartões, os temas e os avisos foram feitos com React e CSS.

### Decisões que valem destacar

**Relacionadas sem IA e sem servidor.** A semelhança entre os textos é calculada no próprio navegador com TF-IDF: palavras raras em comum pesam mais, e corrente e autor iguais somam pontos. O código está em [`relacionadas.ts`](src/services/relacionadas.ts).

**O coração responde na hora.** A tela muda antes de a API confirmar. Se ela recusar, só aquele favorito é desfeito, sem mexer nos outros. O código está em [`useFavorites.ts`](src/hooks/useFavorites.ts).

**Site e API no mesmo domínio.** A Vercel repassa `/api` para o Render. Assim o cookie de login é do próprio site, e navegadores que bloqueiam cookies de terceiros não atrapalham.

**Login levado a sério.**
- A sessão é um JWT em cookie `httpOnly`, que o JavaScript da página não consegue ler.
- As senhas são guardadas como hash, com scrypt e sal.
- Há limite de tentativas por IP e por conta.
- O link de nova senha vale 30 minutos, funciona uma vez e derruba as sessões abertas.

**Feito para ler.** A paleta vem do papel, do musgo e da argila, e o modo escuro lembra uma floresta à noite. Os títulos usam Fraunces, os textos longos usam Literata, e as animações diminuem para quem pede menos movimento no sistema.

## Como rodar

Você precisa do **Node.js 22.12+** e do **Docker**.

**1. API e banco**

```bash
git clone https://github.com/plpedreira/filodly.git
cd filodly/filosofia-api

cp .env.example .env     # depois troque o JWT_SECRET
docker compose up -d     # sobe o PostgreSQL
npm install
npm run db:migrate       # cria as tabelas
npm run db:seed          # coloca as 365 filosofias no banco
npm run dev              # http://localhost:3333
```

**2. Site**, em outro terminal, na raiz do projeto:

```bash
npm install
npm run dev              # http://localhost:5173
```

O site já procura a API em `http://localhost:3333`. O login com Google e o envio de e-mails são opcionais: sem eles, o resto funciona, e o link de nova senha aparece no log da API.

<details>
<summary><strong>Variáveis de ambiente do site</strong></summary>

<br/>

| Variável | Para que serve |
| --- | --- |
| `VITE_API_URL` | Endereço da API. Em produção é `/api` |
| `VITE_GOOGLE_CLIENT_ID` | Liga o botão do Google. Use o mesmo valor do `GOOGLE_CLIENT_ID` da API |

No Google Cloud, cadastre o endereço do site terminado em `/entrar` nos "URIs de redirecionamento autorizados".

As variáveis da API estão explicadas no [`.env.example`](filosofia-api/.env.example) dela.

</details>

<details>
<summary><strong>Outros comandos</strong></summary>

<br/>

```bash
npm run build      # gera a versão de produção em dist/
npm run preview    # serve essa versão localmente
npm run lint       # verifica o código com ESLint
```

</details>

<details>
<summary><strong>Estrutura de pastas</strong></summary>

<br/>

```
├── src/
│   ├── components/   # peças da interface: cartões, menus, avisos
│   ├── hooks/        # conta, favoritos, coleção e tema
│   ├── pages/        # uma por rota
│   ├── services/     # API, armazenamento local, relacionadas
│   └── types/
├── public/           # ícones, manifesto e service worker
├── filosofia-api/
│   ├── prisma/       # tabelas, migrations e os textos das filosofias
│   └── src/          # rotas, login e serviços externos
├── vercel.json       # repasse do /api e cabeçalhos de segurança
└── render.yaml       # receita da API no Render
```

</details>

As rotas e os detalhes do backend estão no [README da API](filosofia-api).

## Próximos passos

- [x] 365 filosofias, uma para cada dia do ano
- [x] API, banco de dados e contas
- [x] Explorar com cartões e filosofias relacionadas
- [x] Instalar no celular como aplicativo
- [ ] Explicações com inteligência artificial

## Autor

Feito por **Pedro Lucas Araujo Pedreira**.

[GitHub](https://github.com/plpedreira) · [LinkedIn](https://www.linkedin.com/in/pedro-lucas-araujo-pedreira-7b0b9b261/)

## Licença

Todos os direitos reservados. O código está aqui para ser lido, não para ser reutilizado sem autorização. Veja o arquivo [LICENSE](LICENSE).
