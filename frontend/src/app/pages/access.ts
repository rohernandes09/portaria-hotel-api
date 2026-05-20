import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, AccessLog, Room } from '../services/api.service';

@Component({
  selector: 'app-access',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div class="page-title">
        <h1>Controle de Portaria & Acessos</h1>
        <p>Registro e controle em tempo real de visitantes, prestadores de serviços e veículos no condomínio hoteleiro</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" (click)="openEntryModal()">🛡️ Registrar Entrada</button>
      </div>
    </div>

    <!-- Stats summary of active people -->
    <div class="stats-summary-row" *ngIf="!loading">
      <div class="summary-badge glass-panel">
        <span class="active-pulse"></span>
        <span><strong>{{ countInside() }}</strong> Pessoas Ativas no Hotel</span>
      </div>
    </div>

    <!-- Search Gate Logs -->
    <div class="search-container">
      <input 
        type="text" 
        class="form-control" 
        placeholder="🔍 Pesquisar por Nome, CPF ou Placa do Veículo..." 
        [(ngModel)]="searchQuery"
        (keyup)="onSearchKeyup()"
      />
      <button class="btn btn-secondary" (click)="loadAccessLogs()">Pesquisar</button>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="text-center" style="padding: 40px;">
      <div class="spinner" style="margin: 0 auto 15px;"></div>
      <p>Consultando registros de acesso da portaria...</p>
    </div>

    <!-- Access Logs Table -->
    <div *ngIf="!loading" class="table-container">
      <table class="custom-table">
        <thead>
          <tr>
            <th>Pessoa / Nome</th>
            <th>CPF</th>
            <th>Papel</th>
            <th>Veículo (Placa)</th>
            <th>Destino (Quarto)</th>
            <th>Entrada</th>
            <th>Saída</th>
            <th class="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let log of logs">
            <td>
              <div class="user-cell">
                <span class="user-icon">{{ log.role === 'Guest' ? '🏨' : log.role === 'Visitor' ? '👤' : '🛠️' }}</span>
                <div>
                  <div style="font-weight: 600;">{{ log.name }}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">{{ log.purpose }}</div>
                </div>
              </div>
            </td>
            <td>{{ log.cpf }}</td>
            <td>
              <span class="role-tag" [ngClass]="'tag-' + log.role.toLowerCase()">
                {{ log.role === 'Guest' ? 'Hóspede' : log.role === 'Visitor' ? 'Visitante' : log.role === 'Employee' ? 'Funcionário' : 'Prestador' }}
              </span>
            </td>
            <td>
              <span *ngIf="log.plateNumber" class="plate-badge">{{ log.plateNumber }}</span>
              <span *ngIf="!log.plateNumber" class="text-muted" style="font-size: 0.85rem;">Pedestre</span>
            </td>
            <td>
              <span *ngIf="log.room" style="font-weight: 600; color: var(--accent-secondary);">
                Quarto {{ log.room.number }}
              </span>
              <span *ngIf="!log.room" class="text-muted" style="font-size: 0.85rem;">Portaria / Geral</span>
            </td>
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
              <span *ngIf="log.exitTime" class="text-muted" style="font-size: 0.85rem;">Saída Registrada</span>
            </td>
          </tr>
          <tr *ngIf="logs.length === 0">
            <td colspan="8" class="text-center text-muted" style="padding: 40px;">
              Nenhum registro de acesso encontrado para a pesquisa.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ENTRY LOG MODAL -->
    <div *ngIf="isModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 550px;">
        <button class="modal-close" (click)="closeModal()">✕</button>
        <h3 class="modal-title">Registrar Acesso / Entrada</h3>

        <form (submit)="executeRegisterEntry($event)">
          <div class="form-group">
            <label class="form-label">Nome Completo *</label>
            <input type="text" class="form-control" name="entryName" [(ngModel)]="entryModel.name" required />
          </div>

          <div class="form-row">
            <div class="form-group col-6">
              <label class="form-label">CPF *</label>
              <input type="text" class="form-control" name="entryCpf" placeholder="000.000.000-00" [(ngModel)]="entryModel.cpf" required />
            </div>
            <div class="form-group col-6">
              <label class="form-label">Tipo de Acesso *</label>
              <select class="form-control form-select" name="entryRole" [(ngModel)]="entryModel.role" required>
                <option value="Visitor">Visitante Geral</option>
                <option value="Provider">Prestador de Serviço</option>
                <option value="Employee">Funcionário</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group col-6">
              <label class="form-label">Quarto Destino (Se aplicável)</label>
              <select class="form-control form-select" name="entryRoomId" [(ngModel)]="entryModel.roomId">
                <option value="">Nenhum / Acesso Geral</option>
                <option *ngFor="let r of rooms" [value]="r.id">Quarto {{ r.number }} ({{ r.category }})</option>
              </select>
            </div>
            <div class="form-group col-6">
              <label class="form-label">Placa do Veículo (Opcional)</label>
              <input type="text" class="form-control" name="entryPlate" placeholder="ABC-1234" [(ngModel)]="entryModel.plateNumber" style="text-transform: uppercase;" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Motivo da Entrada / Observações *</label>
            <input type="text" class="form-control" name="entryPurpose" placeholder="Ex: Entregar documentos, consertar ar condicionado, etc." [(ngModel)]="entryModel.purpose" required />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Registrar e Liberar</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .stats-summary-row {
      margin-bottom: 25px;
    }

    .summary-badge {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 10px 20px;
      font-size: 0.95rem;
    }

    .active-pulse {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--success);
      box-shadow: 0 0 8px var(--success);
      animation: pulse 1.8s infinite;
    }

    @keyframes pulse {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }

    .form-row {
      display: flex;
      gap: 15px;
    }

    .col-6 {
      flex: 1;
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .user-icon {
      font-size: 1.15rem;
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
    .tag-employee { background: rgba(16, 185, 129, 0.1); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.2); }

    .plate-badge {
      background: #334155;
      color: #f1f5f9;
      font-family: 'Outfit', sans-serif;
      font-weight: 600;
      font-size: 0.8rem;
      padding: 3px 8px;
      border-radius: var(--border-radius-sm);
      border: 1px solid rgba(255, 255, 255, 0.1);
      letter-spacing: 0.05em;
    }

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
      font-size: 0.8rem;
      border-radius: var(--border-radius-sm);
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
  `]
})
export class AccessComponent implements OnInit {
  logs: AccessLog[] = [];
  rooms: Room[] = [];
  searchQuery = '';
  loading = true;

  // Modal State
  isModalOpen = false;
  entryModel = this.resetEntryModel();

  private searchTimeout: any = null;

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadAccessLogs();
  }

  async loadAccessLogs() {
    this.loading = true;
    this.cdr.detectChanges();
    try {
      this.logs = await this.apiService.getAccessLogs(this.searchQuery);
    } catch (err: any) {
      alert(`Erro ao buscar registros de acesso: ${err.message}`);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  countInside(): number {
    return this.logs.filter(l => !l.exitTime).length;
  }

  onSearchKeyup() {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.loadAccessLogs();
    }, 400);
  }

  async openEntryModal() {
    try {
      this.rooms = await this.apiService.getRooms();
      this.entryModel = this.resetEntryModel();
      this.isModalOpen = true;
    } catch (err: any) {
      alert(`Erro ao buscar quartos para visitantes: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  closeModal() {
    this.isModalOpen = false;
    this.entryModel = this.resetEntryModel();
    this.cdr.detectChanges();
  }

  resetEntryModel() {
    return {
      name: '',
      cpf: '',
      role: 'Visitor',
      roomId: '',
      purpose: '',
      plateNumber: ''
    };
  }

  async executeRegisterEntry(event: Event) {
    event.preventDefault();
    if (!this.entryModel.name || !this.entryModel.cpf || !this.entryModel.purpose) {
      alert('Nome, CPF e Finalidade do acesso são obrigatórios.');
      return;
    }

    if (this.entryModel.plateNumber) {
      this.entryModel.plateNumber = this.entryModel.plateNumber.toUpperCase();
    }

    try {
      await this.apiService.logEntry({
        name: this.entryModel.name,
        cpf: this.entryModel.cpf,
        role: this.entryModel.role,
        roomId: this.entryModel.roomId ? Number(this.entryModel.roomId) : null,
        purpose: this.entryModel.purpose,
        plateNumber: this.entryModel.plateNumber
      });
      this.closeModal();
      await this.loadAccessLogs();
    } catch (err: any) {
      alert(`Falha ao registrar entrada: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  async registerExit(id: number) {
    try {
      await this.apiService.logExit(id);
      await this.loadAccessLogs();
    } catch (err: any) {
      alert(`Erro ao registrar saída: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }
}
