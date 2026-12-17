import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        console.log('Sessão expirada');
      }

      if (error.status === 403) {
        console.log('Você não tem permissão');
      }

      if (error.status === 500) {
        console.log('Erro interno do servidor');
      }

      return throwError(() => error);
    }),
  );
};
