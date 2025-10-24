import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const AuthInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  if (req.url.endsWith('/login') || req.url.endsWith('/signup')) {
    return next(req);
  }
  const authService = inject(AuthService);
  console.log('AuthInterceptor - Initialized and running');
  const token = authService.getToken();
  console.log('AuthInterceptor - Token:', token);
  console.log('AuthInterceptor - Request URL:', req.url);

  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log(
      'AuthInterceptor - Added Authorization header:',
      authReq.headers.get('Authorization')
    );
    return next(authReq);
  }

  console.log(
    'AuthInterceptor - No token, sending request without Authorization'
  );
  return next(req);
};
