import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, timer, map, switchMap, first } from 'rxjs';
import { ProductService } from '../services/product.service';

export function releaseDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) {
      return null;
    }
    const release = new Date(`${value}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return release >= today ? null : { releaseInPast: true };
  };
}

export function revisionMatchesRelease(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const release = group.get('date_release')?.value as string | undefined;
    const revision = group.get('date_revision')?.value as string | undefined;
    if (!release || !revision) {
      return null;
    }
    const expected = new Date(`${release}T00:00:00`);
    expected.setFullYear(expected.getFullYear() + 1);
    const actual = new Date(`${revision}T00:00:00`);
    return actual.getTime() === expected.getTime() ? null : { revisionMismatch: true };
  };
}

export function uniqueIdValidator(productService: ProductService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const id = (control.value as string | undefined)?.trim();
    if (!id) {
      return timer(0).pipe(map(() => null));
    }
    return timer(300).pipe(
      switchMap(() => productService.verifyId(id)),
      map((exists) => (exists ? { idExists: true } : null)),
      first(),
    );
  };
}
