import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-login-component',
  standalone: false,
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class LoginComponent {
  private fb = inject(FormBuilder);

  public form!: FormGroup;

  constructor() {
    this.initForm();
  }

  public onSubmit(e: any): void {
    console.log(e);
    console.log(this.form.value);
  }

  public getErrorMessage(fieldName: 'email' | 'password'): string {
    const field: AbstractControl = this.form.controls[fieldName];
    const isRequired: boolean = field?.errors?.['required'];

    if (isRequired) {
      return 'Field is required';
    }
    return fieldName === 'email' ? 'Email is not valid' : 'Min length is 5';
  }

  private initForm(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(5)]],
    });
  }
}
