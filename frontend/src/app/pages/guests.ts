import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Guest } from '../services/api.service';

@Component({
  selector: 'app-guests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div class="page-title">
        <h1>Cadastro de Hóspedes</h1>
        <p>Gerenciamento de hóspedes do hotel e registro de veículos</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" (click)="openModal()">➕ Novo Hóspede</button>
      </div>
    </div>

    <!-- Search Section -->
    <div class="search-container">
      <input 
        type="text" 
        class="form-control" 
        placeholder="🔍 Pesquisar por Nome, CPF ou Telefone..." 
        [(ngModel)]="searchQuery"
        (keyup)="onSearchKeyup()"
      />
      <button class="btn btn-secondary" (click)="loadGuests()">Pesquisar</button>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="text-center" style="padding: 40px;">
      <div class="spinner" style="margin: 0 auto 15px;"></div>
      <p>Carregando catálogo de hóspedes...</p>
    </div>

    <!-- Main Content Table -->
    <div *ngIf="!loading" class="table-container">
      <table class="custom-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>CPF</th>
            <th>Email</th>
            <th>Telefone</th>
            <th>Placa do Carro</th>
            <th class="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let guest of guests">
            <td>
              <div style="font-weight: 600; color: var(--text-primary);">{{ guest.name }}</div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">{{ guest.address }}</div>
            </td>
            <td>{{ guest.cpf }}</td>
            <td>{{ guest.email }}</td>
            <td>{{ guest.phone }}</td>
            <td>
              <span *ngIf="guest.carPlate" class="plate-badge">{{ guest.carPlate }}</span>
              <span *ngIf="!guest.carPlate" class="text-muted" style="font-size: 0.85rem;">Sem Veículo</span>
            </td>
            <td>
              <div class="table-actions">
                <button class="btn-icon" title="Editar Hóspede" (click)="openModal(guest)">✏️</button>
                <button class="btn-icon" style="color: var(--danger);" title="Excluir Hóspede" (click)="deleteGuest(guest)">🗑️</button>
              </div>
            </td>
          </tr>
          <tr *ngIf="guests.length === 0">
            <td colspan="6" class="text-center text-muted" style="padding: 40px;">
              Nenhum hóspede cadastrado ou encontrado para a pesquisa.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Form (Create/Edit) -->
    <div *ngIf="isModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel">
        <button class="modal-close" (click)="closeModal()">✕</button>
        <h3 class="modal-title">{{ editingGuestId ? 'Editar Cadastro de Hóspede' : 'Novo Hóspede' }}</h3>

        <form (submit)="saveGuest($event)">
          <div class="form-group">
            <label class="form-label">Nome Completo *</label>
            <input type="text" class="form-control" name="name" [(ngModel)]="formModel.name" required />
          </div>

          <div class="form-row">
            <div class="form-group col-6">
              <label class="form-label">CPF *</label>
              <input type="text" class="form-control" name="cpf" placeholder="000.000.000-00" [(ngModel)]="formModel.cpf" required />
            </div>
            <div class="form-group col-6">
              <label class="form-label">Telefone *</label>
              <input type="text" class="form-control" name="phone" placeholder="(31) 99999-9999" [(ngModel)]="formModel.phone" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group col-6">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" name="email" placeholder="nome@provedor.com" [(ngModel)]="formModel.email" />
            </div>
            <div class="form-group col-6">
              <label class="form-label">Placa do Veículo (Opcional)</label>
              <input type="text" class="form-control" name="carPlate" placeholder="ABC-1234" [(ngModel)]="formModel.carPlate" style="text-transform: uppercase;" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Endereço Residencial</label>
            <input type="text" class="form-control" name="address" placeholder="Rua, número, cidade - UF" [(ngModel)]="formModel.address" />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Salvar Cadastro</button>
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
export class GuestsComponent implements OnInit {
  guests: Guest[] = [];
  searchQuery = '';
  loading = true;
  
  // Modal States
  isModalOpen = false;
  editingGuestId: number | null = null;
  formModel: Guest = this.resetFormModel();

  private searchTimeout: any = null;

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadGuests();
  }

  async loadGuests() {
    this.loading = true;
    this.cdr.detectChanges();
    try {
      this.guests = await this.apiService.getGuests(this.searchQuery);
    } catch (err: any) {
      alert(`Erro ao buscar hóspedes: ${err.message}`);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onSearchKeyup() {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.loadGuests();
    }, 400); // Debounce search
  }

  openModal(guest?: Guest) {
    if (guest) {
      this.editingGuestId = guest.id || null;
      this.formModel = { ...guest };
    } else {
      this.editingGuestId = null;
      this.formModel = this.resetFormModel();
    }
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.isModalOpen = false;
    this.formModel = this.resetFormModel();
    this.cdr.detectChanges();
  }

  resetFormModel(): Guest {
    return {
      name: '',
      cpf: '',
      email: '',
      phone: '',
      address: '',
      carPlate: ''
    };
  }

  async saveGuest(event: Event) {
    event.preventDefault();
    if (!this.formModel.name || !this.formModel.cpf || !this.formModel.phone) {
      alert('Nome, CPF e Telefone são campos obrigatórios.');
      return;
    }

    // Capitalize car plate
    if (this.formModel.carPlate) {
      this.formModel.carPlate = this.formModel.carPlate.toUpperCase();
    }

    try {
      if (this.editingGuestId) {
        await this.apiService.updateGuest(this.editingGuestId, this.formModel);
      } else {
        await this.apiService.createGuest(this.formModel);
      }
      this.closeModal();
      await this.loadGuests();
    } catch (err: any) {
      alert(`Falha ao salvar hóspede: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  async deleteGuest(guest: Guest) {
    if (!confirm(`Tem certeza que deseja excluir o cadastro de "${guest.name}"?`)) {
      return;
    }

    try {
      await this.apiService.deleteGuest(guest.id!);
      await this.loadGuests();
    } catch (err: any) {
      alert(`Erro ao excluir hóspede: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }
}
