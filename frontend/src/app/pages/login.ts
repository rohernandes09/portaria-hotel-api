import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-bg-glows">
        <div class="glow glow-1"></div>
        <div class="glow glow-2"></div>
      </div>

      <div class="login-container glass-panel">
        <div class="login-header">
          <span class="login-logo">🏨</span>
          <h1>GRAND PORTAL</h1>
          <p>Sistema Integrado de Portaria & Recepção</p>
        </div>

        <form (submit)="executeLogin($event)" class="login-form">
          <div *ngIf="error" class="error-banner">
            <span class="error-icon">⚠️</span>
            <p>{{ error }}</p>
          </div>

          <div class="form-group">
            <label class="form-label">Usuário</label>
            <div class="input-wrapper">
              <span class="input-icon">👤</span>
              <input 
                type="text" 
                class="form-control" 
                name="username" 
                [(ngModel)]="username" 
                placeholder="Digite seu usuário..." 
                required 
                autocomplete="username"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Senha</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input 
                type="password" 
                class="form-control" 
                name="password" 
                [(ngModel)]="password" 
                placeholder="Digite sua senha..." 
                required 
                autocomplete="current-password"
              />
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
            <span *ngIf="!loading">Entrar no Sistema</span>
            <span *ngIf="loading" class="spinner-sm"></span>
          </button>
        </form>

        <div class="login-footer">
          <p>Para testar use os acessos padrão:</p>
          <div class="test-credentials">
            <div><span>Admin:</span> <code>admin</code> / <code>admin123</code></div>
            <div><span>Operador:</span> <code>operador</code> / <code>operador123</code></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: #0f172a; /* Slate 900 background */
      z-index: 10000;
      overflow: hidden;
    }

    .login-bg-glows {
      position: absolute;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .glow {
      position: absolute;
      border-radius: 50%;
      filter: blur(120px);
      opacity: 0.15;
    }

    .glow-1 {
      width: 400px;
      height: 400px;
      background: var(--accent-primary, #6366f1);
      top: -100px;
      left: -100px;
      animation: float1 15s infinite alternate;
    }

    .glow-2 {
      width: 450px;
      height: 450px;
      background: var(--accent-secondary, #a855f7);
      bottom: -150px;
      right: -100px;
      animation: float2 18s infinite alternate;
    }

    @keyframes float1 {
      0% { transform: translate(0, 0) scale(1); }
      100% { transform: translate(100px, 80px) scale(1.2); }
    }

    @keyframes float2 {
      0% { transform: translate(0, 0) scale(1.1); }
      100% { transform: translate(-120px, -50px) scale(0.9); }
    }

    .login-container {
      width: 100%;
      max-width: 440px;
      padding: 40px;
      border-radius: 24px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      position: relative;
      z-index: 10;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }

    .login-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .login-logo {
      font-size: 3rem;
      display: inline-block;
      margin-bottom: 12px;
      filter: drop-shadow(0 0 15px rgba(99, 102, 241, 0.4));
    }

    .login-header h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 1.8rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      background: linear-gradient(135deg, #ffffff 0%, var(--accent-secondary, #a855f7) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0;
    }

    .login-header p {
      color: var(--text-muted, #94a3b8);
      font-size: 0.85rem;
      margin-top: 8px;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 14px;
      font-size: 1.05rem;
      color: var(--text-muted, #94a3b8);
      pointer-events: none;
    }

    .input-wrapper .form-control {
      padding-left: 45px;
    }

    .error-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(244, 63, 94, 0.08);
      border: 1px solid rgba(244, 63, 94, 0.2);
      border-radius: var(--border-radius-md, 12px);
      padding: 12px 16px;
      color: #fda4af;
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .error-icon {
      font-size: 1.1rem;
      flex-shrink: 0;
    }

    .btn-block {
      width: 100%;
      padding: 14px;
      font-size: 1rem;
      font-weight: 600;
      border-radius: 12px;
      margin-top: 10px;
    }

    .spinner-sm {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255, 255, 255, 0.2);
      border-top: 2px solid #ffffff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      100% { transform: rotate(360deg); }
    }

    .login-footer {
      margin-top: 30px;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      padding-top: 20px;
      font-size: 0.75rem;
      color: var(--text-muted, #94a3b8);
      text-align: center;
    }

    .test-credentials {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-top: 8px;
      background: rgba(0, 0, 0, 0.2);
      border-radius: 8px;
      padding: 8px 12px;
      text-align: left;
      font-family: monospace;
      border: 1px solid rgba(255, 255, 255, 0.02);
    }

    .test-credentials div {
      display: flex;
      justify-content: space-between;
    }

    .test-credentials span {
      color: var(--accent-secondary, #a855f7);
      font-weight: 600;
    }

    .test-credentials code {
      background: rgba(255, 255, 255, 0.05);
      padding: 1px 4px;
      border-radius: 4px;
      color: #e2e8f0;
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;
  error: string | null = null;

  constructor(
    private apiService: ApiService, 
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // If already authenticated, redirect straight to dashboard
    if (this.apiService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  async executeLogin(event: Event) {
    event.preventDefault();
    if (!this.username || !this.password) return;

    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    try {
      const response = await this.apiService.login(this.username, this.password);
      if (response.success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error = response.message || 'Falha ao autenticar.';
      }
    } catch (err: any) {
      this.error = err.message || 'Erro ao conectar ao servidor.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}
