import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { IAuthSuccessResponse } from '../models/user';
import { AuthTokenService } from './auth-token';
import { tap } from 'rxjs';
import { Router } from '@angular/router';

@Service()
export class AuthService {
  private readonly _httpClient = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly _authToken = inject(AuthTokenService);

  login(email: string, password: string) {
    return this._httpClient
      .post<IAuthSuccessResponse>('http://localhost:3000/auth/login', {
        email,
        password,
      })
      .pipe(tap((user) => this._authToken.saveToken(user.token)));
  }

  register(name: string, email: string, password: string) {
    return this._httpClient
      .post<IAuthSuccessResponse>('http://localhost:3000/auth/register', {
        name,
        email,
        password,
      })
      .pipe(tap((user) => this._authToken.saveToken(user.token)));
  }
}
