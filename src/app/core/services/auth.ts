import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { IAuthSuccessResponse, IUser } from '../models/user';
import { AuthTokenService } from './auth-token';
import { tap } from 'rxjs';

@Service()
export class AuthService {
  private readonly _httpClient = inject(HttpClient);
  private readonly _authToken = inject(AuthTokenService);

  private readonly user = signal<IUser | undefined>(undefined);

  readonly userInfo = this.user.asReadonly();

  login(email: string, password: string) {
    return this._httpClient
      .post<IAuthSuccessResponse>('http://localhost:3000/auth/login', {
        email,
        password,
      })
      .pipe(
        tap((user) => this.user.set(user.user)),
        tap((user) => this._authToken.saveToken(user.token)),
      );
  }

  register(name: string, email: string, password: string) {
    return this._httpClient
      .post<IAuthSuccessResponse>('http://localhost:3000/auth/register', {
        name,
        email,
        password,
      })
      .pipe(
        tap((user) => this.user.set(user.user)),
        tap((user) => this._authToken.saveToken(user.token)),
      );
  }

  logout() {
    this.user.set(undefined);
    this._authToken.removeToken();
  }
}
