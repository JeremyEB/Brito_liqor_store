export interface Cliente {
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

export interface CreateClient {
  name: string;
  last_Name: string;
  phone: string;
  address?: string;
  cedula?: string;
}

export interface Client {
  id: number;
  name: string;
  last_Name: string;
}