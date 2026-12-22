import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Header } from '../header/header';

@Component({
  imports: [RouterOutlet, Header],
  selector: 'app-shell',
  styleUrl: './shell.scss',
  templateUrl: './shell.html',
})
export class Shell {
  private readonly _authService = inject(AuthService);

  protected readonly currentUser = rxResource({
    stream: () => this._authService.loadCurrentUser(),
  });
}
