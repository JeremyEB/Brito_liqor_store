export interface Products {
    id: number;
    product_Name: string;
    coste: number;
    price: number;
    profit_Margins: number;
    amount: number;
    expired_Date: number;
    description: number;
    is_Inactive: boolean;
    created_Date: Date;
    modified_Date: Date;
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