import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeesComponentComponent } from './employees-component.component';
import { testProviders } from '../../testing/test-providers';
import { EmployeesService } from '../../core/services/employees.service';
import { of } from 'rxjs';

describe('EmployeesComponentComponent', () => {
  let component: EmployeesComponentComponent;
  let fixture: ComponentFixture<EmployeesComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeesComponentComponent],
      providers: testProviders,
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EmployeesComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends the formatted cedula and temporary password when creating', () => {
    const employeesService = TestBed.inject(EmployeesService);
    const createSpy = spyOn(employeesService, 'CreateEmployees').and.returnValue(of({}));
    spyOn(component, 'loadEmployeesRol');
    component.employeeForm.setValue({
      name: 'Jeremy',
      last_Name: 'Encarnación',
      phone: '8095555555',
      address: 'Santo Domingo',
      cedula: '402-1234567-8',
      rol_Id: 2,
      password: 'Prueba-123',
      is_Inactive: false,
    });

    component.saveEmployee();

    expect(createSpy).toHaveBeenCalledWith({
      name: 'Jeremy',
      last_Name: 'Encarnación',
      phone: '8095555555',
      address: 'Santo Domingo',
      cedula: '402-1234567-8',
      rol_Id: 2,
      password: 'Prueba-123',
    });
  });
});
