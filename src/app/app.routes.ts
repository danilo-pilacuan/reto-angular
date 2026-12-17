import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/product-list/product-list').then((m) => m.ProductList),
    title: 'Productos financieros | Banco Pichincha',
  },
  {
    path: 'products/new',
    loadComponent: () =>
      import('./pages/product-form/product-form').then((m) => m.ProductForm),
    title: 'Nuevo producto | Banco Pichincha',
  },
  {
    path: 'products/:id/edit',
    loadComponent: () =>
      import('./pages/product-form/product-form').then((m) => m.ProductForm),
    title: 'Editar producto | Banco Pichincha',
  },
];

