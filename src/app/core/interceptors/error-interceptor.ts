import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isLoginOrRegister = /\/auth\/(login|register)$/.test(req.url);

      if (error.status === 401 && !isLoginOrRegister) {
        authService.logout();
        router.navigate(['/auth/login'], {
          queryParams: { returnUrl: router.url },
        });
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
