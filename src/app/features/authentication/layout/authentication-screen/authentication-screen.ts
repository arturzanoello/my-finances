import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-authentication-screen',
  styleUrl: './authentication-screen.scss',
  templateUrl: './authentication-screen.html',
})
export class AuthenticationScreen {}
