import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateInvoice, Invoice, InvoiceDetails, PaymentMethod } from '../models/invoice.model';

@Injectable({
    providedIn: 'root'
})

export class InvoiceService {
    private readonly apiUrl = `${environment.apiUrl}Liqor/`;

    constructor(private http: HttpClient) {}

    getAll(): Observable<Invoice[]> {
        return this.http.get<Invoice[]>(`${this.apiUrl}GetAllInvoiceData`)
    }

    getInvoiceDetails(invoiceid: number): Observable<InvoiceDetails[]> {
        return this.http.get<InvoiceDetails[]>(`${this.apiUrl}GetInvoiceById?Id=` + invoiceid)
    }

    createInvoice(invoice:CreateInvoice): Observable<any>{
        return this.http.post(`${this.apiUrl}CreateInvoice`, invoice)
    }

    getPaymentMethods(): Observable<PaymentMethod[]> {
        return this.http.get<PaymentMethod[]>(`${this.apiUrl}GetPaymentMethods`);
    }
}
