import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar">
      <div class="logo-container">
        <span class="logo-icon">🏨</span>
        <div class="logo-text">
          <h2>GRAND PORTAL</h2>
          <span class="logo-subtitle">Portaria & Recepção</span>
        </div>
      </div>

      <nav class="nav-menu">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">📊</span>
          <span class="nav-label">Dashboard</span>
        </a>
        
        <a routerLink="/guests" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">👥</span>
          <span class="nav-label">Hóspedes</span>
        </a>

        <a routerLink="/rooms" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">🛏️</span>
          <span class="nav-label">Quartos</span>
        </a>

        <a routerLink="/stays" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">🔑</span>
          <span class="nav-label">Hospedagens</span>
        </a>

        <a routerLink="/access" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">🛡️</span>
          <span class="nav-label">Portaria (Acessos)</span>
        </a>

        <a routerLink="/deliveries" routerLinkActive="active" class="nav-item">
          <span class="nav-icon">📦</span>
          <span class="nav-label">Encomendas</span>
        </a>

        <a *ngIf="isAdmin()" routerLink="/operators" routerLinkActive="active" class="nav-item border-purple">
          <span class="nav-icon">⚙️</span>
          <span class="nav-label">Operadores</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="user-profile">
          <div class="avatar">{{ getUserInitials() }}</div>
          <div class="user-info">
            <span class="user-name" [title]="getUserName()">{{ getUserName() }}</span>
            <span class="user-role">{{ getUserRoleLabel() }}</span>
          </div>
          <button (click)="logout()" class="btn-logout" title="Sair do sistema">🚪</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      width: var(--sidebar-width);
      height: 100vh;
      position: fixed;
      left: 0;
      top: 0;
      background: var(--bg-glass);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      padding: 30px 20px;
      z-index: 100;
    }

    .logo-container {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 40px;
      padding: 0 10px;
    }

    .logo-icon {
      font-size: 2.2rem;
      filter: drop-shadow(0 0 10px rgba(99, 102, 241, 0.4));
    }

    .logo-text h2 {
      font-size: 1.25rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      background: linear-gradient(135deg, var(--text-primary) 0%, var(--accent-secondary) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0;
    }

    .logo-subtitle {
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--text-muted);
    }

    .nav-menu {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 14px 18px;
      border-radius: var(--border-radius-md);
      color: var(--text-secondary);
      text-decoration: none;
      font-family: 'Outfit', sans-serif;
      font-weight: 500;
      font-size: 0.95rem;
      transition: var(--transition-smooth);
      border: 1px solid transparent;
    }

    .nav-item:hover {
      color: var(--text-primary);
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(255, 255, 255, 0.05);
      transform: translateX(4px);
    }

    .nav-item.active {
      color: #ffffff;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0.03) 100%);
      border-color: rgba(99, 102, 241, 0.25);
      box-shadow: 0 4px 15px 0 rgba(99, 102, 241, 0.05);
      font-weight: 600;
    }

    .border-purple.active {
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(168, 85, 247, 0.03) 100%);
      border-color: rgba(168, 85, 247, 0.25);
    }

    .nav-item.active .nav-icon {
      filter: drop-shadow(0 0 8px var(--accent-primary));
    }

    .nav-icon {
      font-size: 1.25rem;
      transition: var(--transition-smooth);
    }

    .sidebar-footer {
      border-top: 1px solid var(--border-color);
      padding-top: 20px;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 5px;
    }

    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Outfit', sans-serif;
      font-weight: 700;
      font-size: 0.9rem;
      box-shadow: 0 0 10px rgba(99, 102, 241, 0.3);
      flex-shrink: 0;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      max-width: 110px;
    }

    .user-name {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-primary);
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }

    .user-role {
      font-size: 0.75rem;
      color: var(--text-muted);
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }

    .btn-logout {
      background: none;
      border: none;
      font-size: 1.15rem;
      cursor: pointer;
      padding: 6px;
      border-radius: var(--border-radius-sm);
      margin-left: auto;
      transition: var(--transition-smooth);
      opacity: 0.6;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .btn-logout:hover {
      opacity: 1;
      background: rgba(244, 63, 94, 0.1);
      transform: scale(1.05);
    }
  `]
})
export class SidebarComponent {
  constructor(private apiService: ApiService, private router: Router) {}

  isAdmin(): boolean {
    return this.apiService.isAdmin();
  }

  getUserName(): string {
    const user = this.apiService.getCurrentUser();
    return user ? user.name : 'Operador';
  }

  getUserRoleLabel(): string {
    const user = this.apiService.getCurrentUser();
    if (!user) return 'Recepção Ativa';
    return user.role === 'Admin' ? 'Administrador' : 'Operador Turno';
  }

  getUserInitials(): string {
    const user = this.apiService.getCurrentUser();
    if (!user) return 'OP';
    const parts = user.name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return user.name.substring(0, 2).toUpperCase();
  }

  logout() {
    if (confirm('Deseja realmente sair do sistema?')) {
      this.apiService.setCurrentUser(null);
      this.router.navigate(['/login']);
    }
  }
}
