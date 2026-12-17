import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, map } from 'rxjs';
import { BpHeader } from '../../components/bp-header/bp-header';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product.service';
import {
  releaseDateValidator,
  revisionMatchesRelease,
  uniqueIdValidator,
} from '../../validators/product-validators';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, BpHeader],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductForm {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly isEdit = signal(false);
  protected readonly submitting = signal(false);
  protected readonly submitError = signal('');
  protected readonly submitted = signal(false);

  protected readonly form = this.formBuilder.group(
    {
      id: this.formBuilder.control(
        { value: '', disabled: false },
        {
          validators: [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(10),
          ],
          asyncValidators: [uniqueIdValidator(this.productService)],
        },
      ),
      name: this.formBuilder.control('', [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(100),
      ]),
      description: this.formBuilder.control('', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(200),
      ]),
      logo: this.formBuilder.control('', [Validators.required]),
      date_release: this.formBuilder.control('', [
        Validators.required,
        releaseDateValidator(),
      ]),
      date_revision: this.formBuilder.control('', [Validators.required]),
    },
    { validators: [revisionMatchesRelease()] },
  );

  protected readonly idControl = this.form.controls.id;

  protected readonly today = new Date().toISOString().slice(0, 10);

  protected readonly revisionPreview = computed(() => {
    const release = this.form.controls.date_release.value;
    if (!release) {
      return '';
    }
    const date = new Date(`${release}T00:00:00`);
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().slice(0, 10);
  });

  protected readonly title = computed(() =>
    this.isEdit() ? 'Formulario de Edicion' : 'Formulario de Registro',
  );

  constructor() {
    const productId = this.route.snapshot.paramMap.get('id');
    if (productId) {
      this.isEdit.set(true);
      this.idControl.disable();
      this.patchFromList(productId);
    }
  }

  protected hasError(name: 'id' | 'name' | 'description' | 'logo' | 'date_release' | 'date_revision'): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  protected errorFor(name: 'id' | 'name' | 'description' | 'logo' | 'date_release' | 'date_revision'): string {
    const control = this.form.get(name);
    if (!control || !control.errors) {
      return '';
    }
    const errors = control.errors;
    if (errors['required']) {
      return 'Este campo es requerido!';
    }
    if (name === 'id') {
      if (errors['minlength']) return 'ID no valido!';
      if (errors['maxlength']) return 'ID no valido!';
      if (errors['idExists']) return 'El ID ya existe!';
    }
    if (name === 'name' && errors['minlength']) return 'Minimo 5 caracteres!';
    if (name === 'description' && errors['minlength']) return 'Minimo 10 caracteres!';
    if (name === 'date_release' && errors['releaseInPast']) {
      return 'La fecha debe ser igual o mayor a la actual!';
    }
    return 'Valor no valido!';
  }

  protected groupError(): string {
    if (this.form.errors?.['revisionMismatch'] && (this.form.touched || this.submitted())) {
      return 'La fecha de revision debe ser exactamente un ano posterior a la de liberacion!';
    }
    return '';
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    this.submitError.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const product = this.form.getRawValue() as Product;
    this.submitting.set(true);
    const request$ = this.isEdit()
      ? this.productService.update(product)
      : this.productService.create(product);
    request$
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => void this.router.navigate(['/']),
        error: (error: HttpErrorResponse) =>
          this.submitError.set(
            error.status === 400
              ? 'El servidor rechazo el producto. Revisa los datos e intenta de nuevo.'
              : `Error del servicio (HTTP ${error.status}).`,
          ),
      });
  }

  protected onReset(): void {
    this.form.reset();
    this.submitted.set(false);
    this.submitError.set('');
    if (!this.isEdit()) {
      this.idControl.enable();
    }
  }

  private patchFromList(id: string): void {
    // The list page caches products in the service-less route; fetch from API list
    this.productService
      .getAll()
      .pipe(map((response) => response.data.find((product) => product.id === id)))
      .subscribe((product) => {
        if (product) {
          this.form.patchValue(product);
        } else {
          void this.router.navigate(['/']);
        }
      });
  }
}
