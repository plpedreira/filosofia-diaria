import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

// Senhas nunca são salvas como texto. Guardamos um "hash": um resumo
// que não dá para desfazer. No login, calculamos o hash da senha digitada
// e comparamos com o salvo.
//
// O scrypt já vem no Node e foi feito para ser lento de propósito,
// o que atrapalha quem tenta adivinhar senhas em massa.
// O "sal" é um valor aleatório por usuário: duas pessoas com a mesma
// senha ficam com hashes diferentes.

const scryptAsync = promisify(scrypt) as (
  senha: string,
  sal: Buffer,
  tamanho: number
) => Promise<Buffer>;

const TAMANHO_DO_HASH = 64;

// Formato salvo no banco: "sal:hash", os dois em hexadecimal
export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const hash = await scryptAsync(senha, sal, TAMANHO_DO_HASH);

  return `${sal.toString("hex")}:${hash.toString("hex")}`;
}

export async function conferirSenha(senha: string, salvo: string): Promise<boolean> {
  const [salHex, hashHex] = salvo.split(":");

  if (!salHex || !hashHex) return false;

  const esperado = Buffer.from(hashHex, "hex");
  const calculado = await scryptAsync(senha, Buffer.from(salHex, "hex"), esperado.length);

  // timingSafeEqual compara sempre no mesmo tempo, para que a demora
  // da resposta não dê pistas de quantos caracteres batem
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}
