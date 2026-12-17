/**
 * Erro que já sabe o seu status HTTP. Qualquer camada pode lançar, por exemplo
 * `throw new HttpError(404, 'Category not found.')`, e o errorHandler transforma isso
 * na resposta JSON certa. As rotas não precisam montar respostas de erro na mão.
 */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}
