# Filosofia Diária — API

API do Filosofia Diária, feita com Node.js, TypeScript, Fastify, Prisma e PostgreSQL.

## Como rodar

1. Suba o banco: `docker compose up -d`
2. Crie o `.env`: copie o `.env.example` para `.env` e troque o `JWT_SECRET` por um texto aleatório (o próprio arquivo mostra como gerar)
3. Instale as dependências: `npm install` (também gera o cliente do Prisma)
4. Crie as tabelas: `npm run db:migrate`
5. Coloque as filosofias no banco: `npm run db:seed`
6. Rode em modo desenvolvimento: `npm run dev`
7. Teste: abra http://localhost:3333/philosophies/today

## Rotas

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/health` | Confere se a API está de pé |
| GET | `/philosophies` | Lista todas as filosofias, na ordem da sequência diária |
| GET | `/philosophies/today` | A filosofia do dia (mesmo cálculo do frontend) |
| GET | `/philosophies/:id` | Uma filosofia pelo id, ex. `amor-fati` |
| GET | `/philosophies/:id/saiba-mais` | Resumo e link do artigo na Wikipedia em português |

### Conta

O login fica num cookie `httpOnly` com um JWT válido por 7 dias. As senhas são salvas como hash (scrypt, do próprio Node).

| Método | Rota | O que faz |
| --- | --- | --- |
| POST | `/auth/register` | Cria conta com `{ nome, email, senha }` e já entra |
| POST | `/auth/login` | Entra com `{ email, senha }` |
| POST | `/auth/google` | Entra com `{ credential }`, o token do botão do Google |
| POST | `/auth/logout` | Sai (apaga o cookie) |
| GET | `/auth/me` | Quem está logado (401 se ninguém) |

### Favoritos (precisa estar logado)

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/favorites` | Lista os ids favoritados |
| PUT | `/favorites/:id` | Favorita uma filosofia |
| DELETE | `/favorites/:id` | Tira dos favoritos |
| POST | `/favorites/import` | Junta na conta os ids `{ ids: [...] }` que estavam no navegador |

## Scripts

- `npm run dev`: roda a API e reinicia a cada alteração
- `npm run build`: compila para `dist/`
- `npm start`: roda a versão compilada
- `npm run typecheck`: confere os tipos sem gerar arquivos
- `npm run db:migrate`: cria e aplica migrations a partir do `prisma/schema.prisma` (desenvolvimento)
- `npm run db:deploy`: só aplica as migrations que já existem (produção)
- `npm run db:seed`: salva no banco as filosofias de `prisma/data/philosophies.ts`
- `npm run db:studio`: abre uma tela no navegador para ver e editar o banco

## Publicação

A API roda no [Render](https://render.com) (plano grátis) e o banco no [Neon](https://neon.tech). A receita do serviço está no `render.yaml`, na raiz do repositório: a cada push na `main`, o Render instala, compila, aplica as migrations (`db:deploy`) e roda o seed.

Variáveis no Render: `DATABASE_URL` (do Neon), `JWT_SECRET` (gerado pelo Render), `FRONTEND_URL`, `NODE_ENV=production` e, se usar, `GOOGLE_CLIENT_ID`. Em produção não existe `.env`: o `npm start` usa `--env-file-if-exists` e lê as variáveis do painel.

No plano grátis o serviço dorme depois de 15 minutos sem visitas, e a primeira chamada demora uns 30 segundos.

## Estrutura

```
prisma/
├── schema.prisma          tabelas do banco
├── migrations/            histórico de mudanças no banco
├── data/philosophies.ts   textos das filosofias
└── seed.ts                coloca os textos no banco
src/
├── server.ts              coloca a API no ar
├── app.ts                 registra plugins e rotas
├── env.ts                 variáveis de ambiente
├── plugins/auth.ts        cookie, JWT, limite de tentativas e "autenticar"
├── lib/prisma.ts          conexão com o banco
├── lib/dia-do-ano.ts      cálculo da filosofia do dia
├── lib/senha.ts           hash e conferência de senhas
├── routes/philosophies.ts rotas de filosofias
├── routes/auth.ts         cadastro, login, Google, sair
├── routes/favorites.ts    favoritos da conta
├── services/google.ts     confere o token do Google
└── services/wikipedia.ts  busca o resumo na Wikipedia
```
