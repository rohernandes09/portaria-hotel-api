import { Injectable } from '@angular/core';

export interface Guest {
  id?: number;
  name: string;
  cpf: string;
  email: string;
  phone: string;
  address: string;
  carPlate: string;
}

export interface Room {
  id: number;
  number: string;
  category: string;
  dailyRate: number;
  status: string;
}

export interface StayConsumption {
  id: number;
  stayId: number;
  description: string;
  value: number;
  date: string;
}

export interface Stay {
  id: number;
  roomId: number;
  room?: Room;
  guestId: number;
  guest?: Guest;
  checkInDate: string;
  expectedCheckOutDate: string;
  actualCheckOutDate?: string;
  totalPaid: number;
  status: string;
  consumptions: StayConsumption[];
  currentBillTotal: number;
}

export interface AccessLog {
  id: number;
  name: string;
  cpf: string;
  role: string;
  roomId?: number;
  room?: Room;
  purpose: string;
  plateNumber: string;
  entryTime: string;
  exitTime?: string;
}

export interface Delivery {
  id: number;
  guestId: number;
  guest?: Guest;
  roomId: number;
  room?: Room;
  description: string;
  carrier: string;
  receivedDate: string;
  pickedUpDate?: string;
  status: string;
}

export interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  cleaningRooms: number;
  maintenanceRooms: number;
  activeGuests: number;
  pendingCheckinsToday: number;
  pendingCheckoutsToday: number;
  pendingDeliveries: number;
  recentAccessLogs: AccessLog[];
}

export interface Operator {
  id?: number;
  name: string;
  username: string;
  role: string;
  password?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  operator?: Operator;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = `http://${window.location.hostname}:5000/api`;

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers
        },
        ...options
      });

      if (!response.ok) {
        let errorMsg = 'Ocorreu um erro no servidor.';
        try {
          const errData = await response.json();
          errorMsg = errData.message || errorMsg;
        } catch {}
        throw new Error(errorMsg);
      }

      if (response.status === 204) {
        return {} as T;
      }

      return await response.json() as T;
    } catch (error: any) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Dashboard
  getDashboardStats(): Promise<DashboardStats> {
    return this.request<DashboardStats>('/dashboard');
  }

  // Guests (Hóspedes)
  getGuests(search?: string): Promise<Guest[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.request<Guest[]>(`/guests${query}`);
  }

  getGuest(id: number): Promise<Guest> {
    return this.request<Guest>(`/guests/${id}`);
  }

  createGuest(guest: Guest): Promise<Guest> {
    return this.request<Guest>('/guests', {
      method: 'POST',
      body: JSON.stringify(guest)
    });
  }

  updateGuest(id: number, guest: Guest): Promise<void> {
    return this.request<void>(`/guests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(guest)
    });
  }

  deleteGuest(id: number): Promise<void> {
    return this.request<void>(`/guests/${id}`, {
      method: 'DELETE'
    });
  }

  // Rooms (Quartos)
  getRooms(): Promise<Room[]> {
    return this.request<Room[]>('/rooms');
  }

  getRoom(id: number): Promise<Room> {
    return this.request<Room>(`/rooms/${id}`);
  }

  updateRoomStatus(id: number, status: string): Promise<void> {
    return this.request<void>(`/rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  }

  // Stays (Hospedagens / Check-in / Check-out)
  getStays(status?: string): Promise<Stay[]> {
    const query = status ? `?status=${status}` : '';
    return this.request<Stay[]>(`/stays${query}`);
  }

  getStay(id: number): Promise<Stay> {
    return this.request<Stay>(`/stays/${id}`);
  }

  checkIn(roomId: number, guestId: number, expectedCheckOutDate: string): Promise<Stay> {
    return this.request<Stay>('/stays', {
      method: 'POST',
      body: JSON.stringify({ roomId, guestId, expectedCheckOutDate })
    });
  }

  addConsumption(stayId: number, description: string, value: number): Promise<StayConsumption> {
    return this.request<StayConsumption>(`/stays/${stayId}/consumptions`, {
      method: 'POST',
      body: JSON.stringify({ description, value })
    });
  }

  deleteConsumption(id: number): Promise<void> {
    return this.request<void>(`/stays/consumptions/${id}`, {
      method: 'DELETE'
    });
  }

  checkOut(stayId: number): Promise<{ message: string, nights: number, roomRateTotal: number, consumptionsTotal: number, totalPaid: number }> {
    return this.request<any>(`/stays/${stayId}/checkout`, {
      method: 'POST'
    });
  }

  // Access Logs (Portaria)
  getAccessLogs(search?: string): Promise<AccessLog[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.request<AccessLog[]>(`/accesslogs${query}`);
  }

  logEntry(log: { name: string, cpf: string, role: string, roomId?: number | null, purpose?: string, plateNumber?: string }): Promise<AccessLog> {
    return this.request<AccessLog>('/accesslogs', {
      method: 'POST',
      body: JSON.stringify(log)
    });
  }

  logExit(id: number): Promise<void> {
    return this.request<void>(`/accesslogs/${id}/exit`, {
      method: 'PUT'
    });
  }

  // Deliveries (Encomendas)
  getDeliveries(status?: string): Promise<Delivery[]> {
    const query = status ? `?status=${status}` : '';
    return this.request<Delivery[]>(`/deliveries${query}`);
  }

  createDelivery(delivery: { guestId: number, roomId: number, description: string, carrier: string }): Promise<Delivery> {
    return this.request<Delivery>('/deliveries', {
      method: 'POST',
      body: JSON.stringify(delivery)
    });
  }

  markAsDelivered(id: number): Promise<void> {
    return this.request<void>(`/deliveries/${id}/deliver`, {
      method: 'PUT'
    });
  }

  // Operators & Auth
  login(username: string, password: string): Promise<LoginResponse> {
    return this.request<LoginResponse>('/operators/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    }).then(res => {
      if (res.success && res.operator) {
        this.setCurrentUser(res.operator);
      }
      return res;
    });
  }

  getOperators(): Promise<Operator[]> {
    return this.request<Operator[]>('/operators');
  }

  createOperator(op: Partial<Operator>): Promise<Operator> {
    return this.request<Operator>('/operators', {
      method: 'POST',
      body: JSON.stringify(op)
    });
  }

  deleteOperator(id: number): Promise<void> {
    return this.request<void>(`/operators/${id}`, {
      method: 'DELETE'
    });
  }

  getCurrentUser(): Operator | null {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  setCurrentUser(user: Operator | null): void {
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('currentUser');
    }
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'Admin';
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}
