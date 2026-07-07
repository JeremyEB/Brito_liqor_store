export interface Empleados {
  id: number;
  name: string;
  last_Name: string;
  phone: string;
  address: string;
  cedula: string;
  is_Inactive: boolean;
  created_Date: Date;
  modified_Date: Date;
}

export interface EmpleadosRol {
  id: number;
  name: string;
  last_Name: string;
  phone: string;
  address: string;
  cedula: string;
  rol_Name: string;
}

export interface Employee {
  id: number;
  name: string;
  last_Name: string;
}

export interface CreateEmployees {
 name: string;
  last_Name: string;
  phone: string;
  address: string;
  cedula: string;
  rol_Id: number;
}
