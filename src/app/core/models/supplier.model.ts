export interface Supplier {
    id: number;
    name_Supply: string;
    address: string;
    phone: string;
    rnc: string;
    is_Inactive: boolean;
    created_Date: Date;
    modified_Date: Date;
}

export interface CreateSupplier {
    supplier_Name: string;
    address?: string;
    phone?: string;
    rnc?: string;
}

export interface UpdateSupplier extends CreateSupplier {
  is_Inactive: boolean;
}
