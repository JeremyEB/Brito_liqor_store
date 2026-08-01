import { CommonModule, NgClass, NgForOf, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Cliente } from '../../core/models/clients.model';
import { ClientService } from '../../core/services/cliente.service';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import {
  formatDominicanCedula,
  isValidDominicanCedula,
} from '../../core/utils/dominican-cedula.util';
import { DominicanCedulaMaskDirective } from '../../shared/directives/dominican-cedula-mask.directive';

type ClientSortKey =
  | 'name'
  | 'last_Name'
  | 'phone'
  | 'address'
  | 'cedula'
  | 'is_Inactive';

type SortDirection = 'asc' | 'desc';
type StatusFilter = 'all' | 'active' | 'inactive';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    NgIf,
    NgClass,
    NgForOf,
    CommonModule,
    FormsModule,
    DominicanCedulaMaskDirective,
  ],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.scss',
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  allClients: Cliente[] = [];
  loading = false;
  errorMessage = '';
  searchTerm = '';
  statusFilter: StatusFilter = 'all';
  sortKey: ClientSortKey = 'name';
  sortDirection: SortDirection = 'asc';
  isModalOpen = false;
  saving = false;
  editingClientId: number | null = null;
  clientCedulaTouched = false;
  newClient = this.emptyClient();
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  constructor(
    private clienteServices: ClientService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.loading = true;
    this.errorMessage = '';

    this.clienteServices
      .getAll()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (clients) => {
          this.allClients = clients;
          this.applyFilters(false);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Error cargando clientes';
        },
      });
  }

  applyFilters(resetPage = true): void {
    if (resetPage) {
      this.pageNumber = 1;
    }

    const search = this.normalizeText(this.searchTerm);
    const filteredClients = this.allClients.filter((client) => {
      const matchesStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && !client.is_Inactive) ||
        (this.statusFilter === 'inactive' && client.is_Inactive);

      if (!matchesStatus) {
        return false;
      }

      if (!search) {
        return true;
      }

      return [client.name, client.last_Name, client.phone, client.cedula].some(
        (value) => this.normalizeText(value).includes(search),
      );
    });

    filteredClients.sort((first, second) => this.compareClients(first, second));

    this.totalCount = filteredClients.length;
    this.totalPages = Math.ceil(this.totalCount / this.pageSize);
    this.pageNumber =
      this.totalPages > 0 ? Math.min(this.pageNumber, this.totalPages) : 1;

    const startIndex = (this.pageNumber - 1) * this.pageSize;
    this.clientes = filteredClients.slice(startIndex, startIndex + this.pageSize);
  }

  sortBy(key: ClientSortKey): void {
    if (this.sortKey === key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDirection = 'asc';
    }

    this.applyFilters();
  }

  sortIndicator(key: ClientSortKey): string {
    if (this.sortKey !== key) {
      return '↕';
    }

    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  ariaSort(key: ClientSortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey !== key) {
      return 'none';
    }

    return this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.applyFilters();
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) {
      return;
    }

    this.pageNumber++;
    this.applyFilters(false);
  }

  previousPage(): void {
    if (this.pageNumber <= 1) {
      return;
    }

    this.pageNumber--;
    this.applyFilters(false);
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.applyFilters(false);
  }

  openModal(): void {
    this.editingClientId = null;
    this.newClient = this.emptyClient();
    this.clientCedulaTouched = false;
    this.isModalOpen = true;
  }

  editClient(client: Cliente): void {
    this.editingClientId = client.id;
    this.newClient = {
      name: client.name,
      last_Name: client.last_Name,
      phone: client.phone,
      address: client.address,
      cedula: formatDominicanCedula(client.cedula),
      is_Inactive: client.is_Inactive,
    };
    this.clientCedulaTouched = false;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  saveClient(): void {
    if (this.saving) {
      return;
    }

    this.newClient.name = this.newClient.name.trim();
    this.newClient.last_Name = this.newClient.last_Name.trim();
    this.newClient.phone = this.newClient.phone.trim();
    this.clientCedulaTouched = true;

    if (!this.newClient.name || !this.newClient.last_Name || !this.newClient.phone) {
      this.toastr.warning('Complete los campos obligatorios', 'Formulario incompleto');
      return;
    }

    if (this.clientCedulaInvalid) {
      this.toastr.warning(
        'Ingrese una cédula dominicana válida',
        'Cédula inválida',
      );
      return;
    }

    const clientPayload = {
      name: this.newClient.name,
      last_Name: this.newClient.last_Name,
      phone: this.newClient.phone,
      address: this.newClient.address,
      cedula: formatDominicanCedula(this.newClient.cedula),
    };
    const wasCreating = this.editingClientId === null;
    const request$ = wasCreating
      ? this.clienteServices.createClient(clientPayload)
      : this.clienteServices.updateClient(this.editingClientId!, {
          ...clientPayload,
          is_Inactive: this.newClient.is_Inactive,
        });

    this.saving = true;
    request$
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.closeModal();
          this.newClient = this.emptyClient();
          this.toastr.success(
            wasCreating
              ? 'Cliente creado correctamente'
              : 'Cliente actualizado correctamente',
            'Éxito',
          );
          this.editingClientId = null;
          this.loadClients();
        },
        error: (error) => {
          console.error(error);
          this.toastr.error(getApiErrorMessage(error));
        },
      });
  }

  get clientCedulaInvalid(): boolean {
    return !isValidDominicanCedula(this.newClient.cedula);
  }

  private compareClients(first: Cliente, second: Cliente): number {
    const firstValue =
      this.sortKey === 'is_Inactive'
        ? first.is_Inactive
          ? 'Inactivo'
          : 'Activo'
        : first[this.sortKey] ?? '';
    const secondValue =
      this.sortKey === 'is_Inactive'
        ? second.is_Inactive
          ? 'Inactivo'
          : 'Activo'
        : second[this.sortKey] ?? '';

    const comparison = String(firstValue).localeCompare(String(secondValue), 'es', {
      sensitivity: 'base',
      numeric: true,
    });

    return this.sortDirection === 'asc' ? comparison : -comparison;
  }

  private normalizeText(value: string | null | undefined): string {
    return (value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es')
      .trim();
  }

  private emptyClient() {
    return {
      name: '',
      last_Name: '',
      phone: '',
      address: '',
      cedula: '',
      is_Inactive: false,
    };
  }
}
