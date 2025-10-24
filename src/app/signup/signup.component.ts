import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css',
  imports: [CommonModule, FormsModule],
})
export class SignupComponent {
  firstName: string = '';
  middleName: string = '';
  lastName: string = '';
  email: string = '';
  password: string = '';
  message: string = '';

  constructor(private authService: AuthService) {}

  onSubmit() {
    this.message = '';
    this.authService
      .registerUser({
        firstName: this.firstName,
        middleName: this.middleName,
        lastName: this.lastName,
        email: this.email,
        password: this.password,
      })
      .subscribe({
        next: (res) => {
          this.message = 'Registration successful!';
        },
        error: (err) => {
          // Check for 4xx error and display API "detail"
          if (err.status >= 400 && err.status < 500 && err.error?.detail) {
            this.message = err.error.detail;
          } else {
            this.message = 'Registration failed. Please try again.';
          }
        },
      });
  }
}
