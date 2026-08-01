export interface Products {
    id: number;
    product_Name: string;
    coste: number;
    price: number;
    profit_Margins: number;
    amount: number;
    expired_Date: string | null;
    description: string;
    categoria_Id: number;
    is_Inactive: boolean;
    created_Date: string;
    modified_Date: string | null;
}

export interface CreateProduct {
    productName: string;
    coste: number;
    price: number;
    profit_Margins: number;
    amount: number;
    description: string;
    categoria_Id: number;
}

export interface Product {
  id: number;
  name_Product: string;
  price: number;
  amount: number;
}

export interface UpdateProduct extends CreateProduct {
    expired_Date: string | null;
    is_Inactive: boolean;
}
