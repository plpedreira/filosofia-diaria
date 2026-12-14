export type ToastTipo = "sucesso" | "neutro";

export type ToastData = {
  id: number;
  mensagem: string;
  tipo: ToastTipo;
};
