import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = 'http://localhost:3008/api/v1';

  constructor(private http: HttpClient) {}

  registerUser(userData: User): Observable<any> {
    const signupUrl = `${this.baseUrl}/signup`;
    return this.http.post(signupUrl, userData);
  }

  loginUser(credentials: {
    email: string;
    password: string;
  }): Observable<LoginResponse> {
    const loginUrl = `${this.baseUrl}/login`;
    return this.http.post<LoginResponse>(loginUrl, credentials);
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }
}
