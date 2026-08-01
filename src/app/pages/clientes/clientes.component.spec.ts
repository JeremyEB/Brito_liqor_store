import { Cliente } from '../../core/models/clients.model';
import { ClientService } from '../../core/services/cliente.service';
import { ClientesComponent } from './clientes.component';
import { of } from 'rxjs';

describe('ClientesComponent filters', () => {
  let component: ClientesComponent;

  const clients: Cliente[] = [
    {
      id: 1,
      name: 'Ángela',
      last_Name: 'Zapata',
      phone: '809-111-1111',
      address: 'Santo Domingo',
      cedula: '001-0000001-1',
      is_Inactive: false,
      created_Date: new Date(),
      modified_Date: new Date(),
    },
    {
      id: 2,
      name: 'Carlos',
      last_Name: 'Brito',
      phone: '809-222-2222',
      address: 'Santiago',
      cedula: '001-0000002-2',
      is_Inactive: true,
      created_Date: new Date(),
      modified_Date: new Date(),
    },
    {
      id: 3,
      name: 'Ana',
      last_Name: 'Rodríguez',
      phone: '809-333-3333',
      address: 'La Vega',
      cedula: '001-0000003-3',
      is_Inactive: false,
      created_Date: new Date(),
      modified_Date: new Date(),
    },
  ];

  beforeEach(() => {
    component = new ClientesComponent(
      {} as ClientService,
      {} as never,
    );
    component.allClients = [...clients];
    component.applyFilters();
  });

  it('filters by name without distinguishing accents or uppercase', () => {
    component.searchTerm = 'ANGELA';

    component.applyFilters();

    expect(component.clientes.map((client) => client.id)).toEqual([1]);
    expect(component.totalCount).toBe(1);
  });

  it('combines text and status filters', () => {
    component.searchTerm = 'brito';
    component.statusFilter = 'inactive';

    component.applyFilters();

    expect(component.clientes.map((client) => client.id)).toEqual([2]);
  });

  it('sorts a column ascending and toggles it to descending', () => {
    component.sortBy('last_Name');
    expect(component.clientes.map((client) => client.last_Name)).toEqual([
      'Brito',
      'Rodríguez',
      'Zapata',
    ]);

    component.sortBy('last_Name');
    expect(component.clientes.map((client) => client.last_Name)).toEqual([
      'Zapata',
      'Rodríguez',
      'Brito',
    ]);
  });

  it('formats the cedula before creating a client', () => {
    const clientService = jasmine.createSpyObj<ClientService>(
      'ClientService',
      ['createClient'],
    );
    clientService.createClient.and.returnValue(of({}));
    const toastr = jasmine.createSpyObj('ToastrService', [
      'success',
      'warning',
      'error',
    ]);
    const formComponent = new ClientesComponent(clientService, toastr);
    spyOn(formComponent, 'loadClients');
    formComponent.newClient = {
      name: 'Ana',
      last_Name: 'Pérez',
      phone: '8095550101',
      address: 'Santo Domingo',
      cedula: '001-1234567-8',
      is_Inactive: false,
    };

    formComponent.saveClient();

    expect(clientService.createClient).toHaveBeenCalledWith({
      name: 'Ana',
      last_Name: 'Pérez',
      phone: '8095550101',
      address: 'Santo Domingo',
      cedula: '001-1234567-8',
    });
  });

  it('does not create a client with an invalid cedula', () => {
    const clientService = jasmine.createSpyObj<ClientService>(
      'ClientService',
      ['createClient'],
    );
    const toastr = jasmine.createSpyObj('ToastrService', [
      'success',
      'warning',
      'error',
    ]);
    const formComponent = new ClientesComponent(clientService, toastr);
    formComponent.newClient = {
      name: 'Ana',
      last_Name: 'Pérez',
      phone: '8095550101',
      address: 'Santo Domingo',
      cedula: '001-123',
      is_Inactive: false,
    };

    formComponent.saveClient();

    expect(clientService.createClient).not.toHaveBeenCalled();
    expect(toastr.warning).toHaveBeenCalledWith(
      'Ingrese una cédula dominicana válida',
      'Cédula inválida',
    );
  });
});
