# Filosofia Diária — API

API do Filosofia Diária, feita com Node.js, TypeScript, Fastify, Prisma e PostgreSQL.

## Como rodar

1. Suba o banco: `docker compose up -d`
2. Crie o `.env`: copie o `.env.example` para `.env`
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

## Scripts

- `npm run dev`: roda a API e reinicia a cada alteração
- `npm run build`: compila para `dist/`
- `npm start`: roda a versão compilada
- `npm run typecheck`: confere os tipos sem gerar arquivos
- `npm run db:migrate`: aplica mudanças do `prisma/schema.prisma` no banco
- `npm run db:seed`: salva no banco as filosofias de `prisma/data/philosophies.ts`
- `npm run db:studio`: abre uma tela no navegador para ver e editar o banco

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
├── lib/prisma.ts          conexão com o banco
├── lib/dia-do-ano.ts      cálculo da filosofia do dia
├── routes/philosophies.ts rotas de filosofias
└── services/wikipedia.ts  busca o resumo na Wikipedia
```
