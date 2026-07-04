import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { ClientService } from '../../core/services/cliente.service';
import { Cliente } from '../../core/models/clients.model';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [NgIf, NgClass, NgForOf, CommonModule, FormsModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.scss'
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  loading = false;
  errorMessage = '';
  isModalOpen = false;
  newClient = {
    name: '',
    last_Name: '',
    phone: '',
    address: '',
    cedula: ''
  }
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  constructor(private clienteServices: ClientService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadClients();
  }

  /*loadClients(): void {
    this.loading = true;

    this.clienteServices.getAll().subscribe({
      next: (data) => {
        this.clientes = data;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Error cargando clientes';
        this.loading = false;
      }
    })
  }*/

  loadClients(): void {
    this.loading = true;
    this.errorMessage = '';

    this.clienteServices.getPaginated(this.pageNumber, this.pageSize).subscribe({
      next: (data) => {
        this.clientes = data.items;
        this.totalCount = data.totalCount;
        this.pageNumber = data.pageNumber;
        this.pageSize = data.pageSize;
        this.totalPages = data.totalPages;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Error cargando clientes';
        this.loading = false;
      }
    });
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) return;

    this.pageNumber++;
    this.loadClients();
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;

    this.pageNumber--;
    this.loadClients();
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.loadClients();
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  saveClient(): void {
    console.log("Datos, ", this.newClient)
    if(this.newClient.name == "" || this.newClient.last_Name.trim() == "" || this.newClient.phone == "") {
      this.toastr.warning("Complete los campos obligatorios", "Formulario Incompleto")
      return;
    }

    this.clienteServices.createClient(this.newClient).subscribe({
      next: () => {
        this.closeModal();
        this.newClient = {
          name: '',
          last_Name: '',
          phone: '',
          address: '',
          cedula: ''
        };
        this.toastr.success('Cliente creado correctamente', 'Exito')
        this.loadClients();
      },
      error: (error) => {
        console.error(error);
        alert('Error creando el cliente');
      }
    });
  }
}