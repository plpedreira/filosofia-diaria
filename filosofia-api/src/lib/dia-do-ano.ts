// Dia do ano (1 a 366) no fuso de Brasília. Usamos um fuso fixo para que
// a "filosofia do dia" vire à meia-noite do Brasil, e não à meia-noite
// do servidor, que pode estar em qualquer lugar do mundo.
// É o mesmo cálculo do frontend (Home.tsx), então os dois concordam.
export function diaDoAno(data: Date = new Date()): number {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(data);

  const pegar = (tipo: string) =>
    Number(partes.find((parte) => parte.type === tipo)?.value);

  const ano = pegar("year");
  const hoje = Date.UTC(ano, pegar("month") - 1, pegar("day"));
  const inicioDoAno = Date.UTC(ano, 0, 0);

  return (hoje - inicioDoAno) / (1000 * 60 * 60 * 24);
}
