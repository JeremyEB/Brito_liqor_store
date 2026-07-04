import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryServices } from '../../core/services/inventory.service';
import { Products } from '../../core/models/product.model';
import { Category } from '../../core/models/category.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [NgIf, NgClass, NgForOf, CommonModule, FormsModule],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss',
})
export class InventoryComponent implements OnInit {
  inventario: Products[] = [];
  loading = false;
  errorMessage = '';
  isModalOpen = false;
  categories: Category[] = [];
  newProduct = {
    productName: '',
    coste: 0,
    price: 0,
    profit_Margins: 0,
    amount: 0,
    description: '',
    categoria_Id: 0,
  };
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;

  constructor(
    private inventoryServices: InventoryServices,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.loadInventory();
    this.loadCategory();
  }

  /*loadInventory(): void {
    this.loading = true;
    this.inventoryServices.getAll().subscribe({
      next: (data) => {
        this.inventario = data;
        this.loading = false;
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = "Error cargando inventario";
        this.loading = false;
      }
    })
  }*/

  loadInventory(): void {
    this.loading = true;
    this.errorMessage = '';

    this.inventoryServices
      .getPaginated(this.pageNumber, this.pageSize)
      .subscribe({
        next: (data) => {
          this.inventario = data.items;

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

    this.loadInventory();
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;

    this.pageNumber--;

    this.loadInventory();
  }

  changePageSize(): void {
    this.pageNumber = 1;

    this.loadInventory();
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  loadCategory(): void {
    this.inventoryServices.getAllCategory().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  saveProduct(): void {
    console.log('Datos, ', this.newProduct);
    if (
      this.newProduct.productName == '' ||
      this.newProduct.coste == 0 ||
      this.newProduct.price == 0
    ) {
      this.toastr.warning(
        'Complete los campos obligatorios',
        'Formulario Incompleto',
      );
      return;
    }

    this.inventoryServices.createProduct(this.newProduct).subscribe({
      next: () => {
        this.closeModal();
        this.newProduct = {
          productName: '',
          coste: 0,
          price: 0,
          profit_Margins: 0,
          amount: 0,
          description: '',
          categoria_Id: 0,
        };
        this.toastr.success('Producto creado correctamente', 'Exito');
        this.loadInventory();
      },
      error: (error) => {
        console.error(error);
        alert('Error creando el suplidor');
      },
    });
  }
}
