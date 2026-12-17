import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthTokenService } from '../services/auth-token';

export const authGuard: CanActivateFn = (_route, state) => {
  const authToken = inject(AuthTokenService);
  const router = inject(Router);

  if (authToken.hasToken()) return true;

  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: state.url }, // where to go after login
  });
};
