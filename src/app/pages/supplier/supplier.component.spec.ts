import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierComponent } from './supplier.component';
import { testProviders } from '../../testing/test-providers';

describe('SupplierComponent', () => {
  let component: SupplierComponent;
  let fixture: ComponentFixture<SupplierComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplierComponent],
      providers: testProviders,
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SupplierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
