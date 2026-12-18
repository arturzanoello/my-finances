import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-authentication-screen',
  styleUrl: './authentication-screen.scss',
  templateUrl: './authentication-screen.html',
})
export class AuthenticationScreen {}
