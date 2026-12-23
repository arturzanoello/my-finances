import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { IAuthSuccessResponse, IUser } from '../models/user';
import { AuthTokenService } from './auth-token';
import { tap } from 'rxjs';
import { API_URL } from '../configs/config';
import { TransactionService } from './transaction';
import { CategoryService } from './category';

@Service()
export class AuthService {
  private readonly _httpClient = inject(HttpClient);
  private readonly _authToken = inject(AuthTokenService);
  private readonly _transactionService = inject(TransactionService);
  private readonly _categoryService = inject(CategoryService);
  private readonly _apiUrl = inject(API_URL);

  private readonly user = signal<IUser | undefined>(undefined);

  readonly userInfo = this.user.asReadonly();

  login(email: string, password: string) {
    return this._httpClient
      .post<IAuthSuccessResponse>(`${this._apiUrl}/auth/login`, {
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
      .post<IAuthSuccessResponse>(`${this._apiUrl}/auth/register`, {
        name,
        email,
        password,
      })
      .pipe(
        tap((user) => this.user.set(user.user)),
        tap((user) => this._authToken.saveToken(user.token)),
      );
  }

  loadCurrentUser() {
    return this._httpClient
      .get<IUser>(`${this._apiUrl}/auth/me`)
      .pipe(tap((user) => this.user.set(user)));
  }

  logout() {
    this.user.set(undefined);
    this._authToken.removeToken();
    this._categoryService.clear();
    this._transactionService.clear();
  }
}
