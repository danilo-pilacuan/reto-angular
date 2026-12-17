import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BpHeader } from '../../components/bp-header/bp-header';
import { ConfirmModal } from '../../components/confirm-modal/confirm-modal';
import { ContextMenu } from '../../components/context-menu/context-menu';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product.service';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-product-list',
  imports: [DatePipe, RouterLink, BpHeader, ContextMenu, ConfirmModal],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductList {
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  protected readonly state = signal<LoadState>('loading');
  protected readonly errorMessage = signal('');
  protected readonly products = signal<Product[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly pageSize = signal(5);
  protected readonly page = signal(0);

  protected readonly openMenuId = signal<string | null>(null);
  protected readonly pendingDelete = signal<Product | null>(null);
  protected readonly deleting = signal(false);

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

  protected initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]!.toUpperCase())
      .join('');
  }

  protected onSearch(term: string): void {
    this.searchTerm.set(term);
    this.page.set(0);
  }

  protected onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.page.set(0);
  }

  protected toggleMenu(productId: string): void {
    this.openMenuId.update((current) => (current === productId ? null : productId));
  }

  protected closeMenu(): void {
    this.openMenuId.set(null);
  }

  protected onEdit(productId: string): void {
    this.closeMenu();
    void this.router.navigate(['/products', productId, 'edit']);
  }

  protected onDelete(product: Product): void {
    this.closeMenu();
    this.pendingDelete.set(product);
  }

  protected cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  protected confirmDelete(): void {
    const product = this.pendingDelete();
    if (!product) {
      return;
    }
    this.deleting.set(true);
    this.productService.remove(product.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.loadProducts();
      },
      error: (error: HttpErrorResponse) => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.state.set('error');
        this.errorMessage.set(
          error.status === 404
            ? 'El producto ya no existe en el servicio.'
            : `No se pudo eliminar el producto (HTTP ${error.status}).`,
        );
      },
    });
  }

  protected retry(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.state.set('loading');
    this.productService.getAll().subscribe({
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
