import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { LoginResponse } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  message: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.message = '';
    this.authService
      .loginUser({
        email: this.email,
        password: this.password,
      })
      .subscribe({
        next: (res: LoginResponse) => {
          this.message = 'Login successful!';
          localStorage.setItem('auth_token', res.token);
          localStorage.setItem('user', JSON.stringify(res));
          this.router.navigate(['/notes']);
        },
        error: (err) => {
          if (err.status === 401 && err.error?.detail) {
            this.message = err.error.detail;
          } else if (
            err.status >= 400 &&
            err.status < 500 &&
            err.error?.detail
          ) {
            this.message = err.error.detail;
          } else {
            this.message = 'Login failed. Please try again.';
          }
        },
      });
  }
}
