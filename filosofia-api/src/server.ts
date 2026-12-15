import { buildApp } from "./app.js";
import { env } from "./env.js";

const app = await buildApp();

try {
  // host 0.0.0.0 deixa a API acessível também de dentro de containers
  await app.listen({ port: env.port, host: "0.0.0.0" });
} catch (erro) {
  app.log.error(erro);
  process.exit(1);
}
