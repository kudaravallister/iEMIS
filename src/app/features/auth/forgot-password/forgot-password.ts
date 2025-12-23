import { Component, OnInit, ViewChildren, QueryList, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.scss']
})
export class ForgotPassword implements OnInit, OnDestroy {
  forgotForm: FormGroup;
  verifyForm: FormGroup;
  resetForm: FormGroup;

  showConfirmPassword = false;
  showNewPassword = false;

  loading = false;
  error = '';
  success = '';

  currentStep: number = 1;
  totalSteps: number = 3;

  countdown: number = 0;
  countdownInterval: any;

  // Get references to OTP input elements
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    // Step 1: Identity verification form
    this.forgotForm = this.formBuilder.group({
      identifier: ['', [Validators.required]],
      identifierType: ['username']
    });

    // Step 2: OTP verification form
    this.verifyForm = this.formBuilder.group({
      otp: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
      otp1: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      otp2: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      otp3: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      otp4: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      otp5: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      otp6: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]]
    });

    // Step 3: Reset password form
    this.resetForm = this.formBuilder.group({
      newPassword: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
      ]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  ngOnInit(): void {
    // Listen for OTP input changes
    this.setupOtpAutoAdvance();

    // Listen for password changes to update strength
    this.resetForm.get('newPassword')?.valueChanges.subscribe(() => {
      // This triggers the passwordStrength getter to update
    });
  }

  // Custom validator to check if passwords match
  passwordMatchValidator(formGroup: FormGroup) {
    const newPassword = formGroup.get('newPassword')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    
    if (newPassword && confirmPassword && newPassword !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
      return null;
    }
  }

  setupOtpAutoAdvance(): void {
    // Auto-advance OTP inputs
    for (let i = 1; i <= 6; i++) {
      const currentInput = document.getElementById(`otp${i}`) as HTMLInputElement;
      if (currentInput) {
        currentInput.addEventListener('input', () => {
          if (currentInput.value.length === 1 && i < 6) {
            const nextInput = document.getElementById(`otp${i + 1}`) as HTMLInputElement;
            if (nextInput) nextInput.focus();
          }

          // Update the combined OTP field
          this.updateCombinedOtp();
        });

        currentInput.addEventListener('keydown', (event: KeyboardEvent) => {
          if (event.key === 'Backspace' && currentInput.value.length === 0 && i > 1) {
            const prevInput = document.getElementById(`otp${i - 1}`) as HTMLInputElement;
            if (prevInput) prevInput.focus();
          }
        });
      }
    }
  }

  updateCombinedOtp(): void {
    const otpValue =
      (this.verifyForm.get('otp1')?.value || '') +
      (this.verifyForm.get('otp2')?.value || '') +
      (this.verifyForm.get('otp3')?.value || '') +
      (this.verifyForm.get('otp4')?.value || '') +
      (this.verifyForm.get('otp5')?.value || '') +
      (this.verifyForm.get('otp6')?.value || '');

    this.verifyForm.get('otp')?.setValue(otpValue);
  }

  // Handle OTP input
  onOtpInput(event: any, index: number): void {
    const input = event.target;
    const value = input.value;

    // Only allow numbers
    if (value && !/^\d+$/.test(value)) {
      input.value = '';
      return;
    }

    // Update the form control value
    this.verifyForm.get(`otp${index + 1}`)?.setValue(value);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp${index + 2}`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
        nextInput.select();
      }
    }

    // Update the full OTP value
    this.updateCombinedOtp();
  }

  // Handle OTP keydown events
  onOtpKeyDown(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;

    // Handle backspace
    if (event.key === 'Backspace' || event.key === 'Delete') {
      if (!input.value && index > 0) {
        event.preventDefault();
        const prevInput = document.getElementById(`otp${index}`) as HTMLInputElement;
        if (prevInput) {
          prevInput.focus();
          prevInput.select();
        }
      } else if (input.value) {
        // Let the backspace clear the current input first
        // The input event will handle the rest
      }
    }

    // Handle arrow keys
    else if (event.key === 'ArrowLeft' && index > 0) {
      const prevInput = document.getElementById(`otp${index}`) as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
        prevInput.select();
      }
    }
    else if (event.key === 'ArrowRight' && index < 5) {
      const nextInput = document.getElementById(`otp${index + 2}`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
        nextInput.select();
      }
    }

    // Handle paste event
    else if (event.key === 'v' && (event.ctrlKey || event.metaKey)) {
      // Handle paste separately
      event.preventDefault();
      navigator.clipboard.readText().then(text => {
        this.handlePaste(text, index);
      });
    }

    // Only allow numbers and control keys
    else if (!/^\d$/.test(event.key) &&
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(event.key)) {
      event.preventDefault();
    }
  }

  // Optional: Handle paste functionality
  handlePaste(pastedText: string, currentIndex: number): void {
    const digits = pastedText.replace(/\D/g, '').split('');

    for (let i = 0; i < Math.min(digits.length, 6 - currentIndex); i++) {
      const input = document.getElementById(`otp${currentIndex + i + 1}`) as HTMLInputElement;
      if (input) {
        input.value = digits[i];
        this.verifyForm.get(`otp${currentIndex + i + 1}`)?.setValue(digits[i]);
      }
    }

    // Focus the next empty input or the last one
    const nextIndex = Math.min(currentIndex + digits.length, 5);
    const nextInput = document.getElementById(`otp${nextIndex + 1}`) as HTMLInputElement;
    if (nextInput) {
      nextInput.focus();
      nextInput.select();
    }

    this.updateCombinedOtp();
  }

  onForgotSubmit(): void {
    // Mark all fields as touched to show validation errors
    this.forgotForm.markAllAsTouched();
    
    if (this.forgotForm.invalid) {
      this.error = 'Please enter a valid identifier';
      return;
    }

    this.loading = true;
    this.error = '';

    const identifier = this.forgotForm.get('identifier')?.value;
    const identifierType = this.forgotForm.get('identifierType')?.value;

    // Simulate API call
    setTimeout(() => {
      this.loading = false;
      this.success = `Reset instructions sent to ${identifierType === 'email' ? 'your email' : identifierType === 'phone' ? 'your phone' : 'your account'}`;

      // Start countdown for OTP resend
      this.startCountdown();

      // Move to next step
      setTimeout(() => {
        this.currentStep = 2;
        this.success = '';
      }, 1500);
    }, 1000);
  }

  onVerifySubmit(): void {
    // Mark all fields as touched to show validation errors
    this.verifyForm.markAllAsTouched();
    
    if (this.verifyForm.invalid) {
      this.error = 'Please enter a valid 6-digit OTP';
      return;
    }

    this.loading = true;
    this.error = '';

    const otp = this.verifyForm.get('otp')?.value;

    // Simulate OTP verification
    setTimeout(() => {
      this.loading = false;

      if (otp === '123456') {
        this.success = 'OTP verified successfully!';

        // Move to next step
        setTimeout(() => {
          this.currentStep = 3;
          this.success = '';
        }, 1000);
      } else {
        this.error = 'Invalid OTP code. Please try again.';
      }
    }, 1000);
  }

  onResetSubmit(): void {
    // Mark all fields as touched to show validation errors
    this.resetForm.markAllAsTouched();
    
    if (this.resetForm.invalid) {
      if (this.resetForm.get('newPassword')?.errors) {
        this.error = 'Please enter a valid password that meets all requirements';
      } else if (this.resetForm.get('confirmPassword')?.errors?.['passwordMismatch']) {
        this.error = 'Passwords do not match';
      } else {
        this.error = 'Please fill in all required fields';
      }
      return;
    }

    this.loading = true;
    this.error = '';

    setTimeout(() => {
      this.loading = false;
      this.success = 'Password reset successfully! Redirecting to login...';

      // Redirect to login after delay
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
    }, 1000);
  }

  resendOtp(): void {
    if (this.countdown > 0) {
      return;
    }

    this.loading = true;
    this.error = '';

    // Simulate OTP resend
    setTimeout(() => {
      this.loading = false;
      this.success = 'New OTP sent successfully!';

      // Start countdown again
      this.startCountdown();

      // Clear success message
      setTimeout(() => {
        this.success = '';
      }, 2000);
    }, 1000);
  }

  startCountdown(): void {
    this.countdown = 60;

    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }

    this.countdownInterval = setInterval(() => {
      this.countdown--;

      if (this.countdown <= 0) {
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  }

  goBack(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.error = '';
      this.success = '';
    } else {
      this.router.navigate(['/login']);
    }
  }

  get identifierTypeLabel(): string {
    const type = this.forgotForm.get('identifierType')?.value;
    switch (type) {
      case 'email': return 'Email Address';
      case 'phone': return 'Phone Number';
      case 'username': return 'Username';
      default: return 'Username';
    }
  }

  get identifierPlaceholder(): string {
    const type = this.forgotForm.get('identifierType')?.value;
    switch (type) {
      case 'email': return 'Enter your email address';
      case 'phone': return 'Enter your phone number';
      case 'username': return 'Enter your username';
      default: return 'Enter your username';
    }
  }

  // Password strength calculator
  get passwordStrength(): { score: number, label: string, color: string } {
    const password = this.resetForm.get('newPassword')?.value || '';

    if (!password) return { score: 0, label: '', color: 'gray' };

    let score = 0;

    // Length check
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;

    // Complexity checks
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[@$!%*?&]/.test(password)) score++;

    let label = '';
    let color = '';

    if (score <= 2) {
      label = 'Weak';
      color = 'red';
    } else if (score <= 4) {
      label = 'Fair';
      color = 'orange';
    } else {
      label = 'Strong';
      color = 'green';
    }

    return { score, label, color };
  }

  // Check if password meets specific requirements
  passwordMeetsRequirement(requirement: string): boolean {
    const password = this.resetForm.get('newPassword')?.value || '';

    switch (requirement) {
      case 'length':
        return password.length >= 8;
      case 'uppercase':
        return /[A-Z]/.test(password);
      case 'lowercase':
        return /[a-z]/.test(password);
      case 'number':
        return /[0-9]/.test(password);
      case 'special':
        return /[@$!%*?&]/.test(password);
      default:
        return false;
    }
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }
}