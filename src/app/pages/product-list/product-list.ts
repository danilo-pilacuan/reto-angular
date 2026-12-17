import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product.service';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-product-list',
  imports: [DatePipe],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductList {
  private readonly productService = inject(ProductService);

  protected readonly state = signal<LoadState>('loading');
  protected readonly errorMessage = signal('');
  protected readonly products = signal<Product[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly pageSize = signal(10);
  protected readonly page = signal(0);

  protected readonly pageSizes = [5, 10, 20] as const;

  protected readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const products = this.products();
    if (!term) {
      return products;
    }
    return products.filter(
      (product) =>
        product.id.toLowerCase().includes(term) ||
        product.name.toLowerCase().includes(term),
    );
  });

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / this.pageSize())),
  );

  protected readonly paged = computed(() => {
    const size = this.pageSize();
    const start = this.page() * size;
    return this.filtered().slice(start, start + size);
  });

  constructor() {
    this.loadProducts();
  }

  protected onSearch(term: string): void {
    this.searchTerm.set(term);
    this.page.set(0);
  }

  protected onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.page.set(0);
  }

  protected goToPage(index: number): void {
    const target = Math.min(Math.max(index, 0), this.pageCount() - 1);
    this.page.set(target);
  }

  protected retry(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.state.set('loading');
    this.productService
      .getAll()
      .pipe(finalize(() => this.state() === 'loading' && null))
      .subscribe({
        next: (response) => {
          this.products.set(response.data);
          this.state.set('ready');
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(this.describeError(error));
          this.state.set('error');
        },
      });
  }

  private describeError(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'No se pudo conectar con el servicio de productos. Verifica que el mock este corriendo en el puerto 3002.';
    }
    return `El servicio de productos respondio con un error (HTTP ${error.status}).`;
  }
}
