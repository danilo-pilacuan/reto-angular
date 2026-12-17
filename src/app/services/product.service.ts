import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product } from '../models/product';

interface ProductListResponse {
  data: Product[];
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/products`;

  getAll(): Observable<ProductListResponse> {
    return this.http.get<ProductListResponse>(this.baseUrl);
  }

  verifyId(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/verification`, {
      params: { id },
    });
  }

  create(product: Product): Observable<unknown> {
    return this.http.post(this.baseUrl, product);
  }

  update(product: Product): Observable<unknown> {
    return this.http.put(this.baseUrl, product);
  }

  remove(id: string): Observable<unknown> {
    return this.http.delete(this.baseUrl, { params: { id } });
  }
}
