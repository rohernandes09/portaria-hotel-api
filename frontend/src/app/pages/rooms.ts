import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Room } from '../services/api.service';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div class="page-title">
        <h1>Grade de Quartos</h1>
        <p>Visualização e controle de status de todos os aposentos do hotel</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" (click)="loadRooms()">🔄 Atualizar Grid</button>
      </div>
    </div>

    <!-- Stats Bar -->
    <div class="room-stats-bar glass-panel" *ngIf="!loading">
      <div class="stat-indicator">
        <span class="dot dot-available"></span>
        <span>Disponíveis ({{ countStatus('Available') }})</span>
      </div>
      <div class="stat-indicator">
        <span class="dot dot-occupied"></span>
        <span>Ocupados ({{ countStatus('Occupied') }})</span>
      </div>
      <div class="stat-indicator">
        <span class="dot dot-cleaning"></span>
        <span>Em Limpeza ({{ countStatus('Cleaning') }})</span>
      </div>
      <div class="stat-indicator">
        <span class="dot dot-maintenance"></span>
        <span>Em Manutenção ({{ countStatus('Maintenance') }})</span>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="text-center" style="padding: 60px;">
      <div class="spinner" style="margin: 0 auto 15px;"></div>
      <p>Mapeando aposentos do hotel...</p>
    </div>

    <!-- Rooms Visual Grid -->
    <div *ngIf="!loading" class="rooms-grid">
      <div 
        *ngFor="let room of rooms" 
        class="room-card glass-panel"
        [ngClass]="'card-status-' + room.status.toLowerCase()"
        (click)="openEditModal(room)"
      >
        <div class="room-category">{{ room.category }}</div>
        <div class="room-number">{{ room.number }}</div>
        <div class="room-price">{{ room.dailyRate | currency:'BRL':'symbol':'1.2-2' }}/dia</div>
        
        <span class="badge" [ngClass]="'badge-' + room.status.toLowerCase()">
          {{ room.status === 'Available' ? 'Disponível' : room.status === 'Occupied' ? 'Ocupado' : room.status === 'Cleaning' ? 'Limpeza' : 'Manutenção' }}
        </span>
      </div>
    </div>

    <!-- Status Change Modal -->
    <div *ngIf="isModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 450px;">
        <button class="modal-close" (click)="closeModal()">✕</button>
        <h3 class="modal-title">Quarto {{ selectedRoom?.number }}</h3>

        <div class="room-detail-info">
          <div class="info-row">
            <span class="info-label">Categoria:</span>
            <span class="info-value">{{ selectedRoom?.category }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Tarifa Diária:</span>
            <span class="info-value" style="color: var(--accent-secondary); font-weight: 600;">
              {{ selectedRoom?.dailyRate | currency:'BRL':'symbol':'1.2-2' }}
            </span>
          </div>
          <div class="info-row" style="margin-bottom: 25px;">
            <span class="info-label">Status Atual:</span>
            <span class="badge" [ngClass]="'badge-' + selectedRoom?.status?.toLowerCase()">
              {{ selectedRoom?.status }}
            </span>
          </div>
        </div>

        <form (submit)="updateStatus($event)">
          <div class="form-group">
            <label class="form-label">Alterar Status Operacional</label>
            <select class="form-control form-select" name="newStatus" [(ngModel)]="newStatusModel">
              <option value="Available">🟢 Disponível</option>
              <option value="Occupied" disabled>🔵 Ocupado (Apenas via Check-In)</option>
              <option value="Cleaning">🟡 Em Limpeza</option>
              <option value="Maintenance">🔴 Em Manutenção</option>
            </select>
            <small class="text-muted" style="margin-top: 6px; display: block;">
              Nota: O status "Ocupado" é gerenciado automaticamente pelo sistema ao realizar um Check-in ou Check-out.
            </small>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Atualizar Status</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .room-stats-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 25px;
      padding: 18px 25px;
      margin-bottom: 30px;
    }

    .stat-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
    }

    .dot-available { background-color: var(--success); box-shadow: 0 0 6px var(--success); }
    .dot-occupied { background-color: var(--info); box-shadow: 0 0 6px var(--info); }
    .dot-cleaning { background-color: var(--warning); box-shadow: 0 0 6px var(--warning); }
    .dot-maintenance { background-color: var(--danger); box-shadow: 0 0 6px var(--danger); }

    .room-card {
      transition: var(--transition-smooth);
    }

    .room-card:hover {
      transform: translateY(-5px) scale(1.02);
    }

    /* Elegant shadows based on status */
    .card-status-available { border-left: 4px solid var(--success); }
    .card-status-occupied { border-left: 4px solid var(--info); }
    .card-status-cleaning { border-left: 4px solid var(--warning); }
    .card-status-maintenance { border-left: 4px solid var(--danger); }

    .room-detail-info {
      background: rgba(0,0,0,0.15);
      border-radius: var(--border-radius-md);
      padding: 16px 20px;
      margin-bottom: 25px;
      border: 1px solid var(--border-color);
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid rgba(255,255,255,0.03);
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .info-label {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .info-value {
      font-weight: 500;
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
export class RoomsComponent implements OnInit {
  rooms: Room[] = [];
  loading = true;

  // Modal States
  isModalOpen = false;
  selectedRoom: Room | null = null;
  newStatusModel = 'Available';

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadRooms();
  }

  async loadRooms() {
    this.loading = true;
    this.cdr.detectChanges();
    try {
      this.rooms = await this.apiService.getRooms();
    } catch (err: any) {
      alert(`Erro ao buscar quartos: ${err.message}`);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  countStatus(status: string): number {
    return this.rooms.filter(r => r.status === status).length;
  }

  openEditModal(room: Room) {
    this.selectedRoom = room;
    this.newStatusModel = room.status;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedRoom = null;
    this.cdr.detectChanges();
  }

  async updateStatus(event: Event) {
    event.preventDefault();
    if (!this.selectedRoom) return;

    if (this.newStatusModel === 'Occupied' && this.selectedRoom.status !== 'Occupied') {
      alert('Não é possível marcar um quarto como Ocupado manualmente. Por favor utilize a tela de Hospedagens para realizar o Check-in.');
      return;
    }

    try {
      await this.apiService.updateRoomStatus(this.selectedRoom.id, this.newStatusModel);
      this.closeModal();
      await this.loadRooms();
    } catch (err: any) {
      alert(`Erro ao atualizar status: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }
}
