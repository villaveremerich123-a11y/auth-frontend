import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  successMessage: string | null = null;

  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/),
      ],
    ],
    confirmPassword: ['', Validators.required],
    age: [null as number | null, [Validators.min(13), Validators.max(120)]],
  });

  isLoading = this.authService.isLoading;
  error = this.authService.error;

  onSubmit(): void {
    this.successMessage = null;
    this.authService.setError('');

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password, confirmPassword, age } =
      this.registerForm.getRawValue();

    if (password !== confirmPassword) {
      this.authService.setError('Passwords do not match');
      return;
    }

    const payload: {
      name: string;
      email: string;
      password: string;
      age?: number;
    } = {
      name: (name ?? '').trim(),
      email: (email ?? '').trim(),
      password: password ?? '',
    };

    if (age !== null && age !== undefined) {
      payload.age = Number(age);
    }

    this.authService.register(payload).subscribe({
      next: (response) => {
        this.successMessage = response?.message ?? 'Registration successful!';
        this.registerForm.reset();
      },
      error: (err) => {
        console.error('Registration failed:', err);
        const backendMessage = String(
          err?.error?.message ||
            err?.error?.error ||
            this.error() ||
            'Registration failed'
        );
        this.authService.setError(backendMessage);
      },
    });
  }

  get f() {
    return this.registerForm.controls;
  }
}