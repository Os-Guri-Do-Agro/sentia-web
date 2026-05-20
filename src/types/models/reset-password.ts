export interface ResetPassword {
  id: string;
  utilizado: boolean;
  email: string;
  token: string;
  expiracao: Date;
  createdAt: Date;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
}
