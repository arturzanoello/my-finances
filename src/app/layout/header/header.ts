import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  exact: boolean;
}

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly navItems: NavItem[] = [
    { label: 'Categories', icon: 'category', path: '/', exact: true },
    { label: 'Transactions', icon: 'receipt_long', path: '/transactions', exact: false },
  ];
}
