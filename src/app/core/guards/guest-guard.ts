import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  GuardResult,
  MaybeAsync,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthTokenService } from '../services/auth-token';

export const guestGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
): MaybeAsync<GuardResult> => {
  const authToken = inject(AuthTokenService);
  const router = inject(Router);

  const loggedInRoute = router.createUrlTree(['/']);

  const HAS_TOKEN = authToken.hasToken();

  if (!HAS_TOKEN) return true;

  return loggedInRoute;
};
