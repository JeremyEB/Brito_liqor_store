export interface InventoryEntryListItem {
  id: number;
  supplierId: number;
  supplierName: string;
  employeeId: number;
  employeeName: string;
  supplierInvoiceNumber: string;
  observation: string;
  totalPurchase: number;
  productLines: number;
  totalUnits: number;
  isInactive: boolean;
  createdDate: string;
  modifiedDate: string | null;
}

export interface InventoryEntryDetailLine {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface InventoryEntryDetail {
  id: number;
  supplierId: number;
  supplierName: string;
  employeeId: number;
  employeeName: string;
  supplierInvoiceNumber: string;
  observation: string;
  totalPurchase: number;
  isInactive: boolean;
  createdDate: string;
  modifiedDate: string | null;
  details: InventoryEntryDetailLine[];
}

export interface CreateInventoryEntryLine {
  productId: number;
  quantity: number;
  unitCost: number;
  profitMargin: number;
  finalPrice: number;
}

export interface CreateInventoryEntryRequest {
  supplierId: number;
  employeeId: number;
  supplierInvoiceNumber: string;
  observation: string;
  details: CreateInventoryEntryLine[];
}

export interface CreateInventoryEntryResponse {
  message: string;
  entryId: number;
}
