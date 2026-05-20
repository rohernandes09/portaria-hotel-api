import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Stay, Guest, Room, StayConsumption } from '../services/api.service';

@Component({
  selector: 'app-stays',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div class="page-title">
        <h1>Controle de Hospedagens</h1>
        <p>Realize check-ins, registre consumos e efetue check-outs com faturamento automatizado</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" (click)="openCheckInModal()">🔑 Novo Check-In</button>
      </div>
    </div>

    <!-- Active Stays Section -->
    <div class="section-title">Hóspedes Hospedados (Estadias Ativas)</div>

    <!-- Loading State -->
    <div *ngIf="loading" class="text-center" style="padding: 40px;">
      <div class="spinner" style="margin: 0 auto 15px;"></div>
      <p>Consultando estadias ativas...</p>
    </div>

    <!-- Stays Table -->
    <div *ngIf="!loading" class="table-container">
      <table class="custom-table">
        <thead>
          <tr>
            <th>Quarto</th>
            <th>Hóspede</th>
            <th>Data Entrada</th>
            <th>Saída Prevista</th>
            <th>Consumos Extra</th>
            <th>Total Acumulado</th>
            <th class="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let stay of activeStays">
            <td>
              <div style="font-size: 1.15rem; font-weight: 700; color: var(--accent-secondary);">
                {{ stay.room?.number }}
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">
                {{ stay.room?.category }}
              </div>
            </td>
            <td>
              <div style="font-weight: 600;">{{ stay.guest?.name }}</div>
              <div style="font-size: 0.8rem; color: var(--text-secondary);">CPF: {{ stay.guest?.cpf }}</div>
            </td>
            <td class="time-cell">{{ stay.checkInDate | date:'dd/MM/yyyy HH:mm' }}</td>
            <td class="time-cell">{{ stay.expectedCheckOutDate | date:'dd/MM/yyyy' }}</td>
            <td>
              <div style="font-size: 0.9rem; font-weight: 500;">
                {{ sumConsumptions(stay.consumptions) | currency:'BRL':'symbol':'1.2-2' }}
              </div>
              <button 
                class="btn-text-link" 
                (click)="openConsumptionModal(stay)"
              >
                + Lançar Consumo
              </button>
            </td>
            <td>
              <div style="font-size: 1.1rem; font-weight: 700; color: var(--text-primary);">
                {{ stay.currentBillTotal | currency:'BRL':'symbol':'1.2-2' }}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">
                Inclui diárias + consumos
              </div>
            </td>
            <td>
              <div class="table-actions">
                <button 
                  class="btn btn-secondary btn-sm-table"
                  (click)="openBillDetailModal(stay)"
                  style="padding: 6px 10px;"
                  title="Ver Extrato Detalhado"
                >
                  📄 Extrato
                </button>
                <button 
                  class="btn btn-danger btn-sm-table"
                  (click)="openCheckOutModal(stay)"
                  style="padding: 6px 10px;"
                >
                  🚪 Check-Out
                </button>
              </div>
            </td>
          </tr>
          <tr *ngIf="activeStays.length === 0">
            <td colspan="7" class="text-center text-muted" style="padding: 40px;">
              Nenhum hóspede hospedado no momento. Use o botão superior para realizar um Check-in.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ================= MODALS ================= -->

    <!-- 1. CHECK-IN MODAL -->
    <div *ngIf="isCheckInModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 550px;">
        <button class="modal-close" (click)="closeModals()">✕</button>
        <h3 class="modal-title">Novo Check-In de Hóspede</h3>

        <form (submit)="executeCheckIn($event)">
          <div class="form-group">
            <label class="form-label">Selecionar Hóspede *</label>
            <select class="form-control form-select" name="checkinGuestId" [(ngModel)]="checkinModel.guestId" required>
              <option value="" disabled selected>Escolha o hóspede cadastrado...</option>
              <option *ngFor="let g of allGuests" [value]="g.id">
                {{ g.name }} (CPF: {{ g.cpf }})
              </option>
            </select>
            <small class="text-muted" style="margin-top: 6px; display: block;">
              Se o hóspede não estiver cadastrado, cadastre-o na aba <a routerLink="/guests" style="color: var(--accent-primary);">Hóspedes</a> primeiro.
            </small>
          </div>

          <div class="form-row">
            <div class="form-group col-6">
              <label class="form-label">Selecionar Quarto Disponível *</label>
              <select class="form-control form-select" name="checkinRoomId" [(ngModel)]="checkinModel.roomId" required>
                <option value="" disabled selected>Escolha o quarto...</option>
                <option *ngFor="let r of availableRooms" [value]="r.id">
                  Nº {{ r.number }} - {{ r.category }} ({{ r.dailyRate | currency:'BRL' }}/dia)
                </option>
              </select>
            </div>
            <div class="form-group col-6">
              <label class="form-label">Previsão de Saída (Check-out) *</label>
              <input type="date" class="form-control" name="checkinExpectedCheckout" [(ngModel)]="checkinModel.expectedCheckOutDate" required />
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModals()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Confirmar Entrada</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 2. ADD CONSUMPTION MODAL -->
    <div *ngIf="isConsumptionModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 450px;">
        <button class="modal-close" (click)="closeModals()">✕</button>
        <h3 class="modal-title">Lançar Consumo Extra</h3>
        <p style="color: var(--text-secondary); margin-bottom: 20px; font-size: 0.9rem;">
          Quarto {{ selectedStayForConsumption?.room?.number }} - Hóspede: {{ selectedStayForConsumption?.guest?.name }}
        </p>

        <form (submit)="executeAddConsumption($event)">
          <div class="form-group">
            <label class="form-label">Descrição do Item *</label>
            <input 
              type="text" 
              class="form-control" 
              name="consumptionDescription" 
              placeholder="Ex: Coca-cola lata frigobar, Frango Grelhado quarto, etc." 
              [(ngModel)]="consumptionModel.description" 
              required 
            />
          </div>

          <div class="form-group">
            <label class="form-label">Valor Cobrado (R$) *</label>
            <input 
              type="number" 
              step="0.01" 
              min="0.05" 
              class="form-control" 
              name="consumptionValue" 
              placeholder="0,00" 
              [(ngModel)]="consumptionModel.value" 
              required 
            />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModals()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Lançar na Conta</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 3. BILLING DETAIL/STATEMENT MODAL -->
    <div *ngIf="isBillDetailModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 500px;">
        <button class="modal-close" (click)="closeModals()">✕</button>
        <h3 class="modal-title" style="margin-bottom: 10px;">Extrato Parcial de Conta</h3>
        <p style="color: var(--text-secondary); margin-bottom: 20px; font-size: 0.9rem;">
          Quarto {{ selectedStayForBill?.room?.number }} - Hóspede: {{ selectedStayForBill?.guest?.name }}
        </p>

        <div class="bill-details-container">
          <div class="bill-section-title">Serviço de Hospedagem</div>
          <div class="bill-item">
            <span>Check-in em:</span>
            <span>{{ selectedStayForBill?.checkInDate | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
          <div class="bill-item">
            <span>Diária do Quarto ({{ selectedStayForBill?.room?.category }}):</span>
            <span>{{ selectedStayForBill?.room?.dailyRate | currency:'BRL' }}/dia</span>
          </div>
          <div class="bill-item font-highlight">
            <span>Noites calculadas (até hoje):</span>
            <span>{{ calculateNights(selectedStayForBill?.checkInDate) }} noites</span>
          </div>
          <div class="bill-item font-highlight subtotal">
            <span>Subtotal Diárias:</span>
            <span>{{ (calculateNights(selectedStayForBill?.checkInDate) * (selectedStayForBill?.room?.dailyRate || 0)) | currency:'BRL' }}</span>
          </div>

          <div class="bill-section-title" style="margin-top: 20px;">Consumos Adicionais Lançados</div>
          <div class="consumption-list-scroll">
            <div class="bill-item" *ngFor="let item of selectedStayForBill?.consumptions">
              <div>
                <span class="delete-item-cross" (click)="removeConsumption(item.id)">✕</span>
                <span style="font-size: 0.9rem;">{{ item.description }}</span>
                <div style="font-size: 0.7rem; color: var(--text-muted); padding-left: 20px;">
                  {{ item.date | date:'dd/MM HH:mm' }}
                </div>
              </div>
              <span style="font-size: 0.9rem;">{{ item.value | currency:'BRL' }}</span>
            </div>
            <div *ngIf="selectedStayForBill?.consumptions?.length === 0" class="text-muted text-center" style="font-size: 0.85rem; padding: 15px;">
              Nenhum item de frigobar ou serviço de quarto lançado.
            </div>
          </div>
          <div class="bill-item font-highlight subtotal" style="margin-top: 5px;">
            <span>Subtotal Consumos:</span>
            <span>{{ sumConsumptions(selectedStayForBill?.consumptions) | currency:'BRL' }}</span>
          </div>

          <div class="grand-total-row">
            <span>TOTAL GERAL:</span>
            <span>{{ selectedStayForBill?.currentBillTotal | currency:'BRL' }}</span>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-primary" (click)="closeModals()">Fechar Extrato</button>
        </div>
      </div>
    </div>

    <!-- 4. CHECK-OUT BILLING INVOICE MODAL -->
    <div *ngIf="isCheckOutModalOpen" class="modal-overlay">
      <div class="modal-content glass-panel" style="max-width: 500px;">
        <button class="modal-close" (click)="closeModals()">✕</button>
        <h3 class="modal-title" style="color: var(--danger); border-color: rgba(244,63,94,0.15);">Faturamento de Check-Out</h3>
        
        <div class="invoice-container">
          <div class="invoice-header">
            <h4>Informativo de Despesas de Hospedagem</h4>
            <p>Por favor revise os valores finais com o hóspede para fechamento da conta</p>
          </div>

          <div class="invoice-meta">
            <div><strong>Hóspede:</strong> {{ selectedStayForCheckOut?.guest?.name }}</div>
            <div><strong>Quarto:</strong> {{ selectedStayForCheckOut?.room?.number }} ({{ selectedStayForCheckOut?.room?.category }})</div>
            <div><strong>Entrada:</strong> {{ selectedStayForCheckOut?.checkInDate | date:'dd/MM/yyyy HH:mm' }}</div>
            <div><strong>Saída:</strong> {{ currentDate | date:'dd/MM/yyyy HH:mm' }}</div>
          </div>

          <div class="invoice-divider"></div>

          <!-- Billing Sheet -->
          <div class="invoice-row">
            <span>Diárias ({{ calculateNights(selectedStayForCheckOut?.checkInDate) }} noites x {{ selectedStayForCheckOut?.room?.dailyRate | currency:'BRL' }}):</span>
            <span>{{ (calculateNights(selectedStayForCheckOut?.checkInDate) * (selectedStayForCheckOut?.room?.dailyRate || 0)) | currency:'BRL' }}</span>
          </div>
          <div class="invoice-row">
            <span>Total de Taxas e Consumos Extras:</span>
            <span>{{ sumConsumptions(selectedStayForCheckOut?.consumptions) | currency:'BRL' }}</span>
          </div>

          <div class="invoice-divider"></div>

          <div class="invoice-total">
            <span>Valor Total a Pagar:</span>
            <span class="total-value">{{ selectedStayForCheckOut?.currentBillTotal | currency:'BRL' }}</span>
          </div>

          <div class="invoice-payment-msg">
            💳 O pagamento deve ser processado na máquina física (Cartão de Crédito/Débito/Pix) antes de clicar em Confirmar Saída.
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" (click)="closeModals()">Voltar</button>
          <button type="button" class="btn btn-danger" (click)="executeCheckOut()">Confirmar Pagamento & Saída</button>
        </div>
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

    .btn-sm-table {
      font-size: 0.8rem;
      border-radius: var(--border-radius-sm);
    }

    .btn-text-link {
      background: none;
      border: none;
      color: var(--accent-primary);
      cursor: pointer;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0;
      display: block;
      margin-top: 4px;
      transition: var(--transition-smooth);
    }

    .btn-text-link:hover {
      color: var(--accent-secondary);
      text-decoration: underline;
    }

    /* Billing details */
    .bill-section-title {
      font-family: 'Outfit', sans-serif;
      font-weight: 700;
      font-size: 0.95rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent-secondary);
      margin-bottom: 12px;
      border-left: 3px solid var(--accent-secondary);
      padding-left: 8px;
    }

    .bill-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      font-size: 0.85rem;
      border-bottom: 1px solid rgba(255,255,255,0.02);
    }

    .delete-item-cross {
      display: inline-block;
      color: var(--danger);
      cursor: pointer;
      font-weight: bold;
      margin-right: 8px;
      width: 16px;
      height: 16px;
      line-height: 16px;
      text-align: center;
      border-radius: 4px;
      background: rgba(244, 63, 94, 0.08);
      transition: var(--transition-smooth);
    }

    .delete-item-cross:hover {
      background: var(--danger);
      color: #fff;
    }

    .font-highlight {
      font-weight: 500;
      color: var(--text-primary);
    }

    .subtotal {
      font-weight: 600;
      color: var(--text-primary);
      border-top: 1px dashed rgba(255,255,255,0.1);
      border-bottom: none;
      padding-top: 10px;
    }

    .consumption-list-scroll {
      max-height: 160px;
      overflow-y: auto;
      background: rgba(0,0,0,0.1);
      border-radius: var(--border-radius-sm);
      padding: 5px 12px;
      border: 1px solid rgba(255,255,255,0.02);
    }

    .grand-total-row {
      display: flex;
      justify-content: space-between;
      padding: 16px 0;
      margin-top: 15px;
      border-top: 2px solid var(--accent-primary);
      font-family: 'Outfit', sans-serif;
      font-size: 1.15rem;
      font-weight: 700;
      color: #ffffff;
    }

    /* Invoice styles */
    .invoice-container {
      background: rgba(0,0,0,0.2);
      border-radius: var(--border-radius-lg);
      padding: 20px;
      border: 1px solid var(--border-color);
    }

    .invoice-header {
      margin-bottom: 20px;
      text-align: center;
    }

    .invoice-header h4 {
      font-size: 1.1rem;
      color: var(--text-primary);
    }

    .invoice-header p {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .invoice-meta {
      font-size: 0.85rem;
      line-height: 1.6;
      background: rgba(255,255,255,0.02);
      border-radius: var(--border-radius-md);
      padding: 12px;
      border: 1px solid rgba(255,255,255,0.04);
      margin-bottom: 20px;
    }

    .invoice-divider {
      height: 1px;
      border-top: 1px dashed rgba(255,255,255,0.08);
      margin: 15px 0;
    }

    .invoice-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      padding: 6px 0;
    }

    .invoice-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Outfit', sans-serif;
      font-size: 1.25rem;
      font-weight: 700;
      padding: 10px 0;
    }

    .total-value {
      color: var(--success);
      font-size: 1.5rem;
    }

    .invoice-payment-msg {
      background: var(--info-glow);
      color: var(--info);
      border: 1px solid rgba(14, 165, 233, 0.2);
      border-radius: var(--border-radius-md);
      padding: 12px;
      font-size: 0.8rem;
      margin-top: 20px;
      line-height: 1.4;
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
export class StaysComponent implements OnInit {
  activeStays: Stay[] = [];
  allGuests: Guest[] = [];
  availableRooms: Room[] = [];
  loading = true;
  currentDate = new Date();

  // Modals Toggle
  isCheckInModalOpen = false;
  isConsumptionModalOpen = false;
  isBillDetailModalOpen = false;
  isCheckOutModalOpen = false;

  // Selected contexts
  selectedStayForConsumption: Stay | null = null;
  selectedStayForBill: Stay | null = null;
  selectedStayForCheckOut: Stay | null = null;

  // Forms model
  checkinModel = {
    guestId: '',
    roomId: '',
    expectedCheckOutDate: ''
  };

  consumptionModel = {
    description: '',
    value: 0
  };

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadActiveStays();
  }

  async loadActiveStays() {
    this.loading = true;
    this.cdr.detectChanges();
    try {
      this.activeStays = await this.apiService.getStays('Active');
    } catch (err: any) {
      alert(`Erro ao buscar hospedagens: ${err.message}`);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  sumConsumptions(consumptions?: StayConsumption[]): number {
    if (!consumptions) return 0;
    return consumptions.reduce((sum, item) => sum + item.value, 0);
  }

  calculateNights(checkInDateStr?: string): number {
    if (!checkInDateStr) return 1;
    const checkIn = new Date(checkInDateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - checkIn.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 0 ? 1 : diffDays;
  }

  // Check-In Methods
  async openCheckInModal() {
    try {
      this.allGuests = await this.apiService.getGuests();
      const rooms = await this.apiService.getRooms();
      this.availableRooms = rooms.filter(r => r.status === 'Available');

      // Set default checkout to 1 day from now
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().substring(0, 10);

      this.checkinModel = {
        guestId: '',
        roomId: '',
        expectedCheckOutDate: tomorrowStr
      };

      this.isCheckInModalOpen = true;
    } catch (err: any) {
      alert(`Falha ao buscar dados auxiliares: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  async executeCheckIn(event: Event) {
    event.preventDefault();
    if (!this.checkinModel.guestId || !this.checkinModel.roomId || !this.checkinModel.expectedCheckOutDate) {
      alert('Hóspede, Quarto e Data de Check-out são campos obrigatórios.');
      return;
    }

    try {
      await this.apiService.checkIn(
        Number(this.checkinModel.roomId),
        Number(this.checkinModel.guestId),
        this.checkinModel.expectedCheckOutDate
      );
      this.closeModals();
      await this.loadActiveStays();
    } catch (err: any) {
      alert(`Falha ao realizar Check-in: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  // Consumption Methods
  openConsumptionModal(stay: Stay) {
    this.selectedStayForConsumption = stay;
    this.consumptionModel = {
      description: '',
      value: 0
    };
    this.isConsumptionModalOpen = true;
    this.cdr.detectChanges();
  }

  async executeAddConsumption(event: Event) {
    event.preventDefault();
    if (!this.selectedStayForConsumption) return;
    if (!this.consumptionModel.description || this.consumptionModel.value <= 0) {
      alert('Descrição do item e preço válido são obrigatórios.');
      return;
    }

    try {
      await this.apiService.addConsumption(
        this.selectedStayForConsumption.id,
        this.consumptionModel.description,
        this.consumptionModel.value
      );
      this.closeModals();
      await this.loadActiveStays();
    } catch (err: any) {
      alert(`Erro ao adicionar consumo: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  async removeConsumption(id: number) {
    if (!confirm('Deseja excluir a cobrança deste item de consumo?')) return;
    try {
      await this.apiService.deleteConsumption(id);
      
      // Reload statement details manually
      if (this.selectedStayForBill) {
        const updated = await this.apiService.getStay(this.selectedStayForBill.id);
        this.selectedStayForBill = updated;
      }
      await this.loadActiveStays();
    } catch (err: any) {
      alert(`Falha ao excluir consumo: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  // Statement Methods
  openBillDetailModal(stay: Stay) {
    this.selectedStayForBill = stay;
    this.isBillDetailModalOpen = true;
    this.cdr.detectChanges();
  }

  // Check-Out Methods
  openCheckOutModal(stay: Stay) {
    this.selectedStayForCheckOut = stay;
    this.currentDate = new Date();
    this.isCheckOutModalOpen = true;
    this.cdr.detectChanges();
  }

  async executeCheckOut() {
    if (!this.selectedStayForCheckOut) return;
    try {
      const res = await this.apiService.checkOut(this.selectedStayForCheckOut.id);
      alert(`Check-out finalizado!\nTotal pago pelo hóspede: R$ ${res.totalPaid.toFixed(2)} (Ref. a ${res.nights} noites)`);
      this.closeModals();
      await this.loadActiveStays();
    } catch (err: any) {
      alert(`Erro ao efetuar Check-out: ${err.message}`);
    } finally {
      this.cdr.detectChanges();
    }
  }

  closeModals() {
    this.isCheckInModalOpen = false;
    this.isConsumptionModalOpen = false;
    this.isBillDetailModalOpen = false;
    this.isCheckOutModalOpen = false;
    this.selectedStayForConsumption = null;
    this.selectedStayForBill = null;
    this.selectedStayForCheckOut = null;
    this.cdr.detectChanges();
  }
}
