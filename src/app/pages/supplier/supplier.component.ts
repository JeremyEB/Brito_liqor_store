import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { SupplierService } from '../../core/services/supplier.service';
import { Supplier } from '../../core/models/supplier.model';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-supplier',
  standalone: true,
  imports: [NgIf, NgClass, NgForOf, CommonModule, FormsModule],
  templateUrl: './supplier.component.html',
  styleUrl: './supplier.component.scss',
})
export class SupplierComponent implements OnInit {
  supplier: Supplier[] = [];
  loading = false;
  errorMessage = '';
  isModalOpen = false;
  newSupplier = {
    supplier_Name: '',
    address: '',
    phone: '',
    rnc: '',
  };
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  constructor(
    private supplierServices: SupplierService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.loadSupplier();
  }

  /*loadSupplier(): void {
    this.loading = true;

    this.supplierServices.getAll().subscribe({
      next: (data) => {
        this.supplier = data;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Error cargando suplidores';
        this.loading = false;
      }
    })
  }*/

  loadSupplier(): void {
    this.loading = true;
    this.errorMessage = '';

    this.supplierServices
      .getPaginated(this.pageNumber, this.pageSize)
      .subscribe({
        next: (data) => {
          this.supplier = data.items;

          this.totalCount = data.totalCount;
          this.pageNumber = data.pageNumber;
          this.pageSize = data.pageSize;
          this.totalPages = data.totalPages;

          this.loading = false;
        },

        error: (error) => {
          console.error(error);

          this.errorMessage = 'Error cargando suplidores';

          this.loading = false;
        },
      });
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) return;

    this.pageNumber++;

    this.loadSupplier();
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;

    this.pageNumber--;

    this.loadSupplier();
  }

  changePageSize(): void {
    this.pageNumber = 1;

    this.loadSupplier();
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  saveSupplier(): void {
    console.log('Datos', this.newSupplier);
    if (this.newSupplier.supplier_Name == '') {
      this.toastr.warning(
        'Complete los campos obligatorios',
        'Formulario Incompleto',
      );
      return;
    }

    this.supplierServices.createSupplier(this.newSupplier).subscribe({
      next: () => {
        this.closeModal();
        this.newSupplier = {
          supplier_Name: '',
          address: '',
          phone: '',
          rnc: '',
        };
        this.toastr.success('Suplidor creado correctamente', 'Exito');
        this.loadSupplier();
      },
      error: (error) => {
        console.error(error);
        alert('Error creando el suplidor');
      },
    });
  }
}