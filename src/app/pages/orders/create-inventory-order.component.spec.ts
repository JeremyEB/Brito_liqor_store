import { of } from 'rxjs';
import { CreateInventoryOrderComponent } from './create-inventory-order.component';
import { InventoryEntriesService } from './services/inventory-entries.service';

describe('CreateInventoryOrderComponent', () => {
  function createComponent() {
    const entriesService = jasmine.createSpyObj<InventoryEntriesService>(
      'InventoryEntriesService',
      ['create'],
    );
    const toastr = jasmine.createSpyObj('ToastrService', [
      'success',
      'warning',
      'error',
    ]);
    const router = jasmine.createSpyObj('Router', ['navigate']);
    const component = new CreateInventoryOrderComponent(
      {} as never,
      {} as never,
      {} as never,
      entriesService,
      toastr,
      router,
    );
    return { component, entriesService };
  }

  it('calculates the suggested final price from cost and margin', () => {
    const { component } = createComponent();

    expect(component.calculateSuggestedPrice(600, 30)).toBe(780);
  });

  it('keeps a manually reduced price and identifies the margin warning', () => {
    const { component } = createComponent();
    const line = {
      productId: 5,
      productName: 'Ron Reserva',
      quantity: 2,
      unitCost: 600,
      profitMargin: 30,
      finalPrice: 750,
    };

    component.normalizeLine(line);

    expect(line.finalPrice).toBe(750);
    expect(component.isPriceBelowMargin(line)).toBeTrue();
  });

  it('sends cost, profit margin and final price for every product', () => {
    const { component, entriesService } = createComponent();
    entriesService.create.and.returnValue(
      of({ message: 'Entrada creada.', entryId: 15 }),
    );
    component.supplierId = 3;
    component.employeeId = 2;
    component.lines = [{
      productId: 5,
      productName: 'Ron Reserva',
      quantity: 12,
      unitCost: 325.5,
      profitMargin: 30,
      finalPrice: 423.15,
    }];

    component.saveOrder();

    expect(entriesService.create).toHaveBeenCalledWith({
      supplierId: 3,
      employeeId: 2,
      supplierInvoiceNumber: '',
      observation: '',
      details: [{
        productId: 5,
        quantity: 12,
        unitCost: 325.5,
        profitMargin: 30,
        finalPrice: 423.15,
      }],
    });
  });
});
