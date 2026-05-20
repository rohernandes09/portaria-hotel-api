import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Delivery, Stay } from '../services/api.service';

@Component({
  selector: 'app-deliveries',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div class="page-title">
        <h1>Controle de Encomendas</h1>
        <p>Recebimento de correspondências e pacotes de transportadoras para hóspedes</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" (click)="openDeliveryModal()">📦 Receber Pacote</button>
      </div>
    </div>

    <!-- Stats Bar -->
    <div class="stats-summary-row" *ngIf="!loading">
      <div class="summary-badge glass-panel">
        <span class="pending-pulse"></span>
        <span><strong>{{ countPending() }}</strong> Encomendas Aguardando Retirada</span>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="text-center" style="padding: 40px;">
      <div class="spinner" style="margin: 0 auto 15px;"></div>
      <p>Buscando controle de encomendas...</p>
    </div>

    <!-- Deliveries Table -->
    <div *ngIf="!loading" class="table-container">
      <table class="custom-table">
        <thead>
          <tr>
            <th>Quarto</th>
            <th>Hóspede Destinatário</th>
            <th>Descrição do Item</th>
            <th>Transportadora</th>
            <th>Data Recebido</th>
            <th>Data Retirada</th>
            <th>Status</th>
            <th class="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let del of deliveries">
            <td>
              <span style="font-size: 1.1rem; font-weight: 700; color: var(--accent-secondary);">
                {{ del.room?.number }}
              </span>
            </td>
            <td>
              <div style="font-weight: 600;">{{ del.guest?.name }}</div>
              <div style="font-size: 0.8rem; color: var(--text-secondary);">CPF: {{ del.guest?.cpf }}</div>
            </td>
            <td>{{ del.description }}</td>
            <td>
              <span class="carrier-badge">{{ del.carrier }}</span>
            </td>
            <td class="time-cell">{{ del.receivedDate | date:'dd/MM/yyyy HH:mm' }}</td>
            <td class="time-cell">
              <span *ngIf="del.pickedUpDate">{{ del.pickedUpDate | date:'dd/MM/yyyy HH:mm' }}</span>
              <span *ngIf="!del.pickedUpDate" class="text-muted">—</span>
            </td>
            <td>
              <span class="badge" [ngClass]="del.status === 'Pending' ? 'badge-cleaning' : 'badge-available'">
                {{ del.status === 'Pending' ? 'Pendente' : 'Entregue' }}
              </span>
            </td>
            <td>
              <button 
                *ngIf="del.status === 'Pending'" 
                class="btn btn-primary btn-sm-table"
                (click)="handOverDelivery(del.id)"
              >
                🤝 Entregar ao Hóspede
              </button>
              <span *ngIf="del.status === 'Delivered'" class="text-muted" style="font-size: 0.85rem;">Concluído</span>
            </td>
          </tr>
          <tr *ngIf="deliveries.length === 0">
            <td colspan="8" class="text-center text-muted" style="padding: 40px;">
              Nenhuma encomenda registrada no sistema.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- NEW DELIVERY REGISTER MODAL -->
    <div *ngIf="isModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 500px;">
        <button class="modal-close" (click)="closeModal()">✕</button>
        <h3 class="modal-title">Registrar Recebimento de Pacote</h3>

        <form (submit)="executeRegisterDelivery($event)">
          <div class="form-group">
            <label class="form-label">Selecionar Estadia Ativa (Hóspede/Quarto) *</label>
            <select class="form-control form-select" name="delStayId" [(ngModel)]="selectedStayId" (change)="onStayChange()" required>
              <option value="" disabled selected>Escolha o hóspede hospedado...</option>
              <option *ngFor="let s of activeStays" [value]="s.id">
                Quarto {{ s.room?.number }} - {{ s.guest?.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Descrição da Encomenda *</label>
            <input 
              type="text" 
              class="form-control" 
              name="delDescription" 
              placeholder="Ex: Caixa parda Amazon, envelope de documentos, etc." 
              [(ngModel)]="deliveryModel.description" 
              required 
            />
          </div>

          <div class="form-group">
            <label class="form-label">Transportadora / Courier *</label>
            <input 
              type="text" 
              class="form-control" 
              name="delCarrier" 
              placeholder="Ex: Correios (Sedex), Loggi, DHL, FedEx, Entregador Local" 
              [(ngModel)]="deliveryModel.carrier" 
              required 
            />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Registrar Recebimento</button>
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

    .pending-pulse {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--warning);
      box-shadow: 0 0 8px var(--warning);
      animation: pulse 1.8s infinite;
    }

    @keyframes pulse {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(245, 158, 11, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
    }

    .carrier-badge {
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-secondary);
      border: 1px solid var(--border-color);
      padding: 3px 8px;
      border-radius: var(--border-radius-sm);
      font-size: 0.85rem;
    }

    .btn-sm-table {
      font-size: 0.8rem;
      border-radius: var(--border-radius-sm);
      padding: 6px 12px;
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
export class DeliveriesComponent implements OnInit {
  deliveries: Delivery[] = [];
  activeStays: Stay[] = [];
  loading = true;

  // Modal States
  isModalOpen = false;
  selectedStayId = '';
  deliveryModel = {
    guestId: 0,
    roomId: 0,
    description: '',
    carrier: ''
  };

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadDeliveries();
  }

  async loadDeliveries() {
    this.loading = true;
    this.cdr.detectChanges();
    try {
      this.deliveries = await this.apiService.getDeliveries();
    } catch (err: any) {
      alert(`Erro ao carregar encomendas: ${err.message}`);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  countPending(): number {
    return this.deliveries.filter(d => d.status === 'Pending').length;
  }

  async openDeliveryModal() {
    try {
      this.activeStays = await this.apiService.getStays('Active');
      this.selectedStayId = '';
      this.deliveryModel = {
        guestId: 0,
        roomId: 0,
        description: '',
        carrier: ''
      };
      this.isModalOpen = true;
    } catch (err: any) {
      alert(`Falha ao carregar estadias para seleção: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  closeModal() {
    this.isModalOpen = false;
    this.cdr.detectChanges();
  }

  onStayChange() {
    const stay = this.activeStays.find(s => s.id === Number(this.selectedStayId));
    if (stay) {
      this.deliveryModel.guestId = stay.guestId;
      this.deliveryModel.roomId = stay.roomId;
    }
  }

  async executeRegisterDelivery(event: Event) {
    event.preventDefault();
    if (!this.selectedStayId || !this.deliveryModel.description || !this.deliveryModel.carrier) {
      alert('Por favor selecione o hóspede e preencha todos os campos obrigatórios.');
      return;
    }

    try {
      await this.apiService.createDelivery({
        guestId: this.deliveryModel.guestId,
        roomId: this.deliveryModel.roomId,
        description: this.deliveryModel.description,
        carrier: this.deliveryModel.carrier
      });
      this.closeModal();
      await this.loadDeliveries();
    } catch (err: any) {
      alert(`Erro ao registrar encomenda: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  async handOverDelivery(id: number) {
    if (!confirm('Confirmar entrega do pacote em mãos para o hóspede?')) return;
    try {
      await this.apiService.markAsDelivered(id);
      await this.loadDeliveries();
    } catch (err: any) {
      alert(`Falha ao entregar encomenda: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }
}
