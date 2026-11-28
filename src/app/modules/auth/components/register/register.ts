import { Component, DOCUMENT, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserRegisterData } from '../../../../interfaces/userRegisterData';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

export type formFieldTypes = 'email' | 'login' | 'password';

@Component({
  selector: 'app-register',
  standalone: false,
  styleUrl: './register.scss',
  templateUrl: './register.html',
})
export class RegisterComponent {
  public form!: FormGroup;

  private _fb = inject(FormBuilder);
  private _snackBar = inject(MatSnackBar);
  private _router = inject(Router);
  private document = inject(DOCUMENT);

  constructor() {
    this.initForm();
  }

  public onSubmit(e: any): void {
    const login = this.form.value.login;
    const userData: UserRegisterData = {
      email: this.form.value.email,
      password: this.form.value.password,
      login: login,
      isAuth: true,
    };

    const users: UserRegisterData[] = !!document.defaultView?.localStorage.getItem('users')
      ? JSON.parse(document.defaultView?.localStorage.getItem('users') || '')
      : [];
    users.push(userData);

    document.defaultView?.localStorage.setItem(login, JSON.stringify(users));

    this._snackBar.open('Success');
  }

  public getErrorMessage(fieldName: formFieldTypes): string {
    const field: AbstractControl = this.form.controls[fieldName];
    const isRequired: boolean = field?.errors?.['required'];

    if (isRequired) {
      return 'Field is required';
    }

    switch (fieldName) {
      case 'email':
        return 'Email is not valid';
      default:
        return 'Field is required';
    }
  }

  private initForm(): void {
    this.form = this._fb.group({
      email: ['', [Validators.required, Validators.email]],
      login: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(4)]],
    });
  }
}
