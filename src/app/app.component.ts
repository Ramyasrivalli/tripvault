import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/home"><span class="brand-mark">✦</span><span>tripvault<small>TRAVEL, ORGANIZED</small></span></a>
        <div class="nav-label">WORKSPACE</div>
        <a class="nav-link" routerLink="/home" routerLinkActive="active"><span>⌂</span> Home</a>
        <a class="nav-link" routerLink="/trips" routerLinkActive="active"><span>▤</span> My Trips</a>
        <a class="nav-link" routerLink="/trips/create" routerLinkActive="active"><span>＋</span> Create Trip</a>
        <div class="sidebar-bottom"><div class="help-card"><div class="help-icon">?</div><b>Need a hand?</b><p>Keep every travel detail in one place.</p></div><div class="profile"><div class="avatar">R</div><div><b>Travel planner</b><small>Personal workspace</small></div><span class="dots">•••</span></div></div>
      </aside>
      <main class="main-area">
        <header class="topbar"><div class="crumb">Workspace <span>/</span> <b>{{ pageTitle }}</b></div><div class="top-actions"><div class="search-mini">⌕ <span>Search trips...</span><kbd>⌘ K</kbd></div><button class="icon-button" aria-label="Notifications">♧</button><div class="avatar small-avatar">R</div></div></header>
        <router-outlet />
      </main>
    </div>`
})
export class AppComponent {
  pageTitle = 'Home';
  constructor(private router: Router) {
    this.router.events.subscribe(() => {
      const p = this.router.url;
      this.pageTitle = p.includes('/verify') ? 'Review & Verify' : p.includes('/documents') ? 'Travel documents' : p.includes('/create') ? 'Create trip' : p.includes('/trips') ? 'My trips' : 'Home';
    });
  }
}