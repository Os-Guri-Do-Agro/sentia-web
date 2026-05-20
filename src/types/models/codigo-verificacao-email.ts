export interface CodigoVerificacaoEmail {
  id: string;
  email: string;
  codigo: string;
  confirmado: boolean;
  expiracao: Date;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
}
