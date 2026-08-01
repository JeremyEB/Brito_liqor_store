import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventoryComponent } from './inventory.component';
import { testProviders } from '../../testing/test-providers';

describe('InventoryComponent', () => {
  let component: InventoryComponent;
  let fixture: ComponentFixture<InventoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventoryComponent],
      providers: testProviders,
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InventoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('calculates the final price from cost and profit percentage', () => {
    component.newProduct.coste = 600;
    component.newProduct.profit_Margins = 30;

    component.recalculateSuggestedPrice();

    expect(component.suggestedPrice).toBe(780);
    expect(component.newProduct.price).toBe(780);
  });

  it('rounds the suggested price to two decimal places', () => {
    component.newProduct.coste = 99.99;
    component.newProduct.profit_Margins = 15;

    component.recalculateSuggestedPrice();

    expect(component.newProduct.price).toBe(114.99);
  });

  it('warns when the manually entered price is below the suggested price', () => {
    component.newProduct.coste = 600;
    component.newProduct.profit_Margins = 30;
    component.newProduct.price = 750;

    expect(component.isPriceBelowSuggested).toBeTrue();
    expect(component.priceShortfall).toBe(30);
  });
});
