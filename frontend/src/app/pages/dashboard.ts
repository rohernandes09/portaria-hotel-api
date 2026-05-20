import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, DashboardStats, AccessLog } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <div class="page-title">
        <h1>Dashboard Principal</h1>
        <p>Visão geral em tempo real da portaria e recepção do hotel</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" (click)="loadDashboardData()">🔄 Atualizar Painel</button>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="loading-container glass-panel">
      <div class="spinner"></div>
      <p>Carregando informações em tempo real...</p>
    </div>

    <!-- Error State -->
    <div *ngIf="error" class="error-container glass-panel">
      <span class="error-icon">⚠️</span>
      <p>{{ error }}</p>
      <button class="btn btn-secondary" (click)="loadDashboardData()">Tentar Novamente</button>
    </div>

    <div *ngIf="!loading && !error && stats">
      <!-- Stats Cards Row -->
      <div class="stats-grid">
        <div class="stat-card glass-panel border-success">
          <div class="stat-icon icon-success">🛏️</div>
          <div class="stat-info">
            <span class="stat-label">Disponíveis / Total</span>
            <h3 class="stat-value text-gradient-indigo">{{ stats.availableRooms }} <span class="divider">/</span> {{ stats.totalRooms }}</h3>
            <span class="stat-desc">Quartos prontos para check-in</span>
          </div>
        </div>

        <div class="stat-card glass-panel border-info">
          <div class="stat-icon icon-info">🔑</div>
          <div class="stat-info">
            <span class="stat-label">Hóspedes Ativos</span>
            <h3 class="stat-value text-gradient">{{ stats.activeGuests }}</h3>
            <span class="stat-desc">Ocupando {{ stats.occupiedRooms }} quartos atualmente</span>
          </div>
        </div>

        <div class="stat-card glass-panel border-warning">
          <div class="stat-icon icon-warning">📦</div>
          <div class="stat-info">
            <span class="stat-label">Encomendas Pendentes</span>
            <h3 class="stat-value" style="color: var(--warning)">{{ stats.pendingDeliveries }}</h3>
            <span class="stat-desc">Aguardando retirada pelos hóspedes</span>
          </div>
        </div>

        <div class="stat-card glass-panel border-danger">
          <div class="stat-icon icon-danger">🧹</div>
          <div class="stat-info">
            <span class="stat-label">Serviços Pendentes</span>
            <h3 class="stat-value" style="color: var(--danger)">{{ stats.cleaningRooms + stats.maintenanceRooms }}</h3>
            <span class="stat-desc">{{ stats.cleaningRooms }} em limpeza, {{ stats.maintenanceRooms }} em manutenção</span>
          </div>
        </div>
      </div>

      <!-- Quick Actions Grid -->
      <div class="section-title">Ações Rápidas de Recepção</div>
      <div class="actions-grid">
        <a routerLink="/stays" class="action-card glass-panel">
          <span class="action-emoji">🔑</span>
          <h4>Check-In de Hóspede</h4>
          <p>Registrar nova estadia e liberar chaves</p>
        </a>
        <a routerLink="/access" class="action-card glass-panel">
          <span class="action-emoji">🛡️</span>
          <h4>Entrada de Visitante</h4>
          <p>Controlar portão e crachás de acesso</p>
        </a>
        <a routerLink="/deliveries" class="action-card glass-panel">
          <span class="action-emoji">📦</span>
          <h4>Nova Encomenda</h4>
          <p>Registrar pacotes recebidos dos Correios/Amazon</p>
        </a>
      </div>

      <!-- Real-time Gate Logging Table -->
      <div class="table-section">
        <div class="table-header">
          <h3>Últimos Acessos Registrados (Portaria)</h3>
          <a routerLink="/access" class="btn btn-secondary btn-sm">Ver Todos</a>
        </div>
        
        <div class="table-container">
          <table class="custom-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Tipo / Função</th>
                <th>Quarto Visita</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let log of stats.recentAccessLogs">
                <td>
                  <div class="user-cell">
                    <span class="user-icon">{{ log.role === 'Guest' ? '🏨' : log.role === 'Visitor' ? '👤' : '🛠️' }}</span>
                    <span>{{ log.name }}</span>
                  </div>
                </td>
                <td>{{ log.cpf }}</td>
                <td>
                  <span class="role-tag" [ngClass]="'tag-' + log.role.toLowerCase()">
                    {{ log.role === 'Guest' ? 'Hóspede' : log.role === 'Visitor' ? 'Visitante' : log.role === 'Employee' ? 'Funcionário' : 'Prestador' }}
                  </span>
                </td>
                <td>{{ log.room ? 'Quarto ' + log.room.number : 'Portaria Geral' }}</td>
                <td class="time-cell">{{ log.entryTime | date:'dd/MM/yyyy HH:mm' }}</td>
                <td class="time-cell">
                  <span *ngIf="log.exitTime">{{ log.exitTime | date:'dd/MM/yyyy HH:mm' }}</span>
                  <span *ngIf="!log.exitTime" class="pulse-text">🟢 Dentro do Hotel</span>
                </td>
                <td>
                  <button 
                    *ngIf="!log.exitTime" 
                    class="btn btn-danger btn-sm-table"
                    (click)="registerExit(log.id)"
                  >
                    🚪 Registrar Saída
                  </button>
                  <span *ngIf="log.exitTime" class="text-muted">Concluído</span>
                </td>
              </tr>
              <tr *ngIf="stats.recentAccessLogs.length === 0">
                <td colspan="7" class="text-center text-muted" style="padding: 30px;">
                  Nenhum registro de acesso recente encontrado na portaria.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loading-container, .error-container {
      padding: 60px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid rgba(255,255,255,0.05);
      border-top: 4px solid var(--accent-primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .error-icon {
      font-size: 3rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 25px;
      margin-bottom: 40px;
    }

    .stat-card {
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .stat-icon {
      width: 54px;
      height: 54px;
      border-radius: var(--border-radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
    }

    .icon-success { background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); }
    .icon-info { background: rgba(14, 165, 233, 0.1); border: 1px solid rgba(14, 165, 233, 0.2); }
    .icon-warning { background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.2); }
    .icon-danger { background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.2); }

    .stat-info {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .stat-label {
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .stat-value {
      font-family: 'Outfit', sans-serif;
      font-size: 2rem;
      font-weight: 800;
      line-height: 1.1;
      margin: 4px 0;
    }

    .stat-value .divider {
      color: var(--text-muted);
      font-size: 1.3rem;
      font-weight: 400;
    }

    .stat-desc {
      color: var(--text-muted);
      font-size: 0.75rem;
    }

    .section-title {
      font-family: 'Outfit', sans-serif;
      font-size: 1.3rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 20px;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 25px;
      margin-bottom: 45px;
    }

    .action-card {
      padding: 30px 24px;
      text-decoration: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .action-card:hover {
      border-color: var(--accent-primary);
      transform: translateY(-4px);
    }

    .action-emoji {
      font-size: 2.2rem;
      margin-bottom: 5px;
      display: inline-block;
    }

    .action-card h4 {
      font-size: 1.15rem;
      font-weight: 600;
    }

    .action-card p {
      color: var(--text-secondary);
      font-size: 0.85rem;
    }

    .table-section {
      margin-bottom: 40px;
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .table-header h3 {
      font-size: 1.3rem;
      font-weight: 700;
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 500;
    }

    .user-icon {
      font-size: 1.1rem;
    }

    .role-tag {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .tag-guest { background: rgba(99, 102, 241, 0.1); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.2); }
    .tag-visitor { background: rgba(14, 165, 233, 0.1); color: #38bdf8; border: 1px solid rgba(14, 165, 233, 0.2); }
    .tag-provider { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.2); }

    .pulse-text {
      color: var(--success);
      font-size: 0.85rem;
      font-weight: 600;
      animation: textPulse 2s infinite;
    }

    @keyframes textPulse {
      0% { opacity: 0.7; }
      50% { opacity: 1; }
      100% { opacity: 0.7; }
    }

    .btn-sm-table {
      padding: 6px 12px;
      font-size: 0.8rem;
      border-radius: var(--border-radius-sm);
    }

    .btn-sm {
      padding: 8px 16px;
      font-size: 0.85rem;
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;
  error: string | null = null;

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  async loadDashboardData() {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();
    try {
      this.stats = await this.apiService.getDashboardStats();
    } catch (err: any) {
      this.error = err.message || 'Erro ao carregar os dados do painel.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async registerExit(id: number) {
    try {
      await this.apiService.logExit(id);
      await this.loadDashboardData(); // Reload stats and logs
    } catch (err: any) {
      alert(`Falha ao registrar saída: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }
}
