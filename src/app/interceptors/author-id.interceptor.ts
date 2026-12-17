import { HttpInterceptorFn } from '@angular/common/http';
import { AUTHOR_ID } from './author-id';

export const authorIdInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { authorId: AUTHOR_ID } }));
