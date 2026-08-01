export interface Invoice {
  factura_Id: number;
  cliente: string;
  empleado: string;
  subtotal: number;
  descuento: number;
  total_Factura: number;
  fecha_Creacion: Date | string;
  is_Inactive?: boolean;
  isInactive?: boolean;
}

export interface InvoiceDetails {
  id: number;
  facturacion_Id: number;
  nombre_Producto: string;
  cantidad: number;
  precio_Unitario: number;
  total_Linea: number;
  fecha_Creacion: Date;
}

export interface CreateInvoice {
  cliente_Id?: number | null;
  empleado_Id: number;
  descuento: number;
  detalles: CreateInvoiceDetail[];
  pagos: CreateInvoicePayment[];
}

export interface CreateInvoiceDetail {
  producto_Id: number;
  cantidad: number;
}

export interface CreateInvoicePayment {
  metodo_Pago_Id: number;
  monto: number;
  referencia?: string | null;
  ultimos_Digitos_Tarjeta?: string | null;
}

export interface PaymentMethod {
  id: number;
  nombre_Metodo: string;
  inactivo: boolean;
  fecha_Creacion: string;
  fecha_Modificacion: string | null;
}

export interface InvoiceItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}
