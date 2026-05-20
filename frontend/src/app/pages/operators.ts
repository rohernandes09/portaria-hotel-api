import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Operator } from '../services/api.service';

@Component({
  selector: 'app-operators',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div class="page-title">
        <h1>Gerenciar Operadores</h1>
        <p>Controle de credenciais de acesso, criação e exclusão de operadores e administradores do sistema</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" (click)="openModal()">➕ Novo Operador</button>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="text-center" style="padding: 40px;">
      <div class="spinner" style="margin: 0 auto 15px;"></div>
      <p>Carregando lista de operadores...</p>
    </div>

    <!-- Main Content Table -->
    <div *ngIf="!loading" class="table-container">
      <table class="custom-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Usuário (Username)</th>
            <th>Nível de Acesso (Cargo)</th>
            <th class="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let op of operators">
            <td>
              <div class="user-cell">
                <span class="user-avatar-initials">{{ getInitials(op.name) }}</span>
                <div>
                  <div style="font-weight: 600; color: var(--text-primary);">{{ op.name }}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);" *ngIf="op.username === 'admin'">Administrador Principal</div>
                </div>
              </div>
            </td>
            <td>
              <code>{{ op.username }}</code>
            </td>
            <td>
              <span class="role-tag" [ngClass]="op.role === 'Admin' ? 'tag-admin' : 'tag-operator'">
                {{ op.role === 'Admin' ? 'Administrador' : 'Operador Recepção' }}
              </span>
            </td>
            <td>
              <div class="table-actions">
                <button 
                  class="btn-icon" 
                  style="color: var(--danger);" 
                  title="Excluir Operador" 
                  (click)="deleteOperator(op)"
                  [disabled]="op.username === 'admin'"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
          <tr *ngIf="operators.length === 0">
            <td colspan="4" class="text-center text-muted" style="padding: 40px;">
              Nenhum operador cadastrado.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Form (Create) -->
    <div *ngIf="isModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 480px;">
        <button class="modal-close" (click)="closeModal()">✕</button>
        <h3 class="modal-title">Novo Operador / Usuário</h3>

        <form (submit)="saveOperator($event)">
          <div class="form-group">
            <label class="form-label">Nome Completo *</label>
            <input type="text" class="form-control" name="name" [(ngModel)]="formModel.name" placeholder="Ex: Roberto Carlos..." required />
          </div>

          <div class="form-group">
            <label class="form-label">Usuário de Login (Username) *</label>
            <input type="text" class="form-control" name="username" [(ngModel)]="formModel.username" placeholder="Ex: roberto.silva" required style="text-transform: lowercase;" />
          </div>

          <div class="form-row">
            <div class="form-group col-6">
              <label class="form-label">Senha de Acesso *</label>
              <input type="password" class="form-control" name="password" [(ngModel)]="formModel.password" placeholder="Mín. 4 digitos" required />
            </div>
            <div class="form-group col-6">
              <label class="form-label">Nível de Permissão *</label>
              <select class="form-control form-select" name="role" [(ngModel)]="formModel.role" required>
                <option value="Operator">Operador Recepção</option>
                <option value="Admin">Administrador</option>
              </select>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Salvar Operador</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-row {
      display: flex;
      gap: 15px;
    }

    .col-6 {
      flex: 1;
    }

    .table-actions {
      display: flex;
      gap: 8px;
      justify-content: center;
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-avatar-initials {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.85rem;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .role-tag {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .tag-admin {
      background: rgba(168, 85, 247, 0.1);
      color: #c084fc;
      border: 1px solid rgba(168, 85, 247, 0.2);
    }

    .tag-operator {
      background: rgba(99, 102, 241, 0.1);
      color: #818cf8;
      border: 1px solid rgba(99, 102, 241, 0.2);
    }

    .btn-icon:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    code {
      background: rgba(0,0,0,0.2);
      border-radius: 4px;
      padding: 3px 6px;
      color: #fbbf24;
      font-size: 0.85rem;
      border: 1px solid rgba(255, 255, 255, 0.03);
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
export class OperatorsComponent implements OnInit {
  operators: Operator[] = [];
  loading = true;
  isModalOpen = false;

  formModel: Partial<Operator> = this.resetFormModel();

  constructor(
    private apiService: ApiService, 
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Security check: Only Admin can access this page
    if (!this.apiService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.apiService.isAdmin()) {
      alert('Acesso negado: Somente administradores podem gerenciar operadores.');
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loadOperators();
  }

  async loadOperators() {
    this.loading = true;
    this.cdr.detectChanges();
    try {
      this.operators = await this.apiService.getOperators();
    } catch (err: any) {
      alert(`Erro ao buscar operadores: ${err.message}`);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  getInitials(name: string): string {
    if (!name) return 'OP';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  openModal() {
    this.formModel = this.resetFormModel();
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.isModalOpen = false;
    this.formModel = this.resetFormModel();
    this.cdr.detectChanges();
  }

  resetFormModel(): Partial<Operator> {
    return {
      name: '',
      username: '',
      password: '',
      role: 'Operator'
    };
  }

  async saveOperator(event: Event) {
    event.preventDefault();
    if (!this.formModel.name || !this.formModel.username || !this.formModel.password) {
      alert('Nome completo, usuário e senha são obrigatórios.');
      return;
    }

    // Force lowercase username
    this.formModel.username = this.formModel.username.toLowerCase();

    try {
      await this.apiService.createOperator(this.formModel);
      this.closeModal();
      await this.loadOperators();
    } catch (err: any) {
      alert(`Falha ao salvar operador: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  async deleteOperator(op: Operator) {
    if (op.username === 'admin') {
      alert('Não é possível excluir o usuário administrador principal.');
      return;
    }

    if (!confirm(`Tem certeza que deseja excluir o operador "${op.name}" (Usuário: ${op.username})?`)) {
      return;
    }

    try {
      await this.apiService.deleteOperator(op.id!);
      await this.loadOperators();
    } catch (err: any) {
      alert(`Erro ao excluir operador: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }
}
