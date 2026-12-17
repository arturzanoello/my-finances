import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthTokenService } from '../services/auth-token';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authTokenService = inject(AuthTokenService);

  const HAS_TOKEN = authTokenService.hasToken();

  if (HAS_TOKEN) {
    const newRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authTokenService.getToken()}`,
      },
    });

    return next(newRequest);
  }

  return next(req);
};
