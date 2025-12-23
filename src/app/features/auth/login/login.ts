import { Component, OnInit, OnDestroy, ViewChildren, QueryList, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha-2';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    RecaptchaModule,
    RecaptchaFormsModule,
  ],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent implements OnInit, OnDestroy, AfterViewInit {
  loginForm: FormGroup;
  loading = false;
  validatingUser = false;
  error = '';
  returnUrl = '';
  
  // Use environment variable for production
  siteKey = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';  // Test key (replace with your actual key)

  // OTP properties
  showOtpField = false;
  otpSent = false;
  userId: string | null = null;
  username: string | null = null;
  otpResendTimer = 0;
  otpResendInterval: any;
  
  // OTP input boxes
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {
    // Use FormControl for better control over disabled state
    this.loginForm = this.formBuilder.group({
      username: new FormControl({ value: '', disabled: false }, [Validators.required]),
      password: new FormControl({ value: '', disabled: false }, [Validators.required]),
      rememberMe: [false],
      recaptcha: ['', [Validators.required]],
      otp: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]]
    });
  }

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
    
    if (this.authService.isLoggedIn()) {
      this.router.navigate([this.returnUrl]);
    }

    // Check for existing OTP session
    this.checkExistingOTPSession();
  }

  ngAfterViewInit(): void {
    // Focus on first OTP input when OTP field is shown
    if (this.showOtpField && this.otpInputs && this.otpInputs.first) {
      setTimeout(() => {
        this.otpInputs.first.nativeElement.focus();
      }, 100);
    }
  }

  // Handle reCAPTCHA errors
  onRecaptchaError(error: any): void {
    console.error('reCAPTCHA error:', error);
    if (error === 'timeout') {
      this.error = 'reCAPTCHA verification timed out. Please refresh and try again.';
      this.loginForm.get('recaptcha')?.setValue(null);
      this.loginForm.get('recaptcha')?.markAsTouched();
    }
  }

  checkExistingOTPSession(): void {
    const savedUsername = sessionStorage.getItem('tempUsername');
    if (savedUsername) {
      this.loginForm.patchValue({ username: savedUsername });
      this.username = savedUsername;
      
      // Clear recaptcha validation for OTP step
      this.loginForm.get('recaptcha')?.clearValidators();
      this.loginForm.get('recaptcha')?.updateValueAndValidity();
      
      // Check if OTP is still valid
      this.authService.hasPendingOTP(savedUsername).subscribe({
        next: (hasPendingOTP: boolean) => {
          if (hasPendingOTP) {
            // Get user ID from localStorage
            if (typeof window !== 'undefined') {
              const userId = localStorage.getItem('otp_user_id');
              if (userId) {
                this.userId = userId;
                this.showOtpField = true;
                this.otpSent = true;
                this.startOtpResendTimer();
                
                // Update OTP validators
                this.loginForm.get('otp')?.setValidators([
                  Validators.required,
                  Validators.pattern(/^[0-9]{6}$/)
                ]);
                this.loginForm.get('otp')?.updateValueAndValidity();
                
                // Focus on OTP input after view init
                setTimeout(() => {
                  if (this.otpInputs && this.otpInputs.first) {
                    this.otpInputs.first.nativeElement.focus();
                  }
                }, 200);
              }
            }
          }
        }
      });
    }
  }

  // Step 1: Validate username and password with 3-second loader
  validateUser(): void {
    // Mark all fields as touched to show validation errors
    this.markFormGroupTouched(this.loginForm);
    
    // Check if form is valid (including recaptcha)
    if (this.loginForm.get('username')?.invalid || 
        this.loginForm.get('password')?.invalid || 
        this.loginForm.get('recaptcha')?.invalid) {
      return;
    }

    this.validatingUser = true;
    this.error = '';

    // Disable form controls instead of using [disabled] binding
    this.loginForm.get('username')?.disable();
    this.loginForm.get('password')?.disable();

    const credentials = {
      username: this.loginForm.get('username')?.value,
      password: this.loginForm.get('password')?.value
    };

    // Show loader for 3 seconds before API call
    setTimeout(() => {
      this.authService.validateUserAndGenerateOTP(credentials).subscribe({
        next: (response: any) => {
          this.validatingUser = false;
          
          // Store user ID and username for OTP verification
          this.userId = response.userId;
          this.username = response.username;
          
          // Show OTP field
          this.showOtpField = true;
          this.otpSent = true;
          
          // Clear recaptcha validation for OTP step
          this.loginForm.get('recaptcha')?.clearValidators();
          this.loginForm.get('recaptcha')?.updateValueAndValidity();
          
          // Update OTP validators
          this.loginForm.get('otp')?.setValidators([
            Validators.required,
            Validators.pattern(/^[0-9]{6}$/)
          ]);
          this.loginForm.get('otp')?.updateValueAndValidity();
          
          // Start OTP resend timer
          this.startOtpResendTimer();
          
          // Store username temporarily
          sessionStorage.setItem('tempUsername', credentials.username);
          
          // Focus on first OTP input
          setTimeout(() => {
            if (this.otpInputs && this.otpInputs.first) {
              this.otpInputs.first.nativeElement.focus();
            }
          }, 100);
          
          // Show OTP in console for testing (remove in production)
          console.log('Generated OTP for testing:', response.otp);
        },
        error: (error: any) => {
          this.validatingUser = false;
          // Re-enable form controls on error
          this.loginForm.get('username')?.enable();
          this.loginForm.get('password')?.enable();
          this.error = error.message || 'Invalid username or password';
          
          // Reset recaptcha on error
          this.loginForm.get('recaptcha')?.setValue(null);
        }
      });
    }, 3000); // Fixed: 3-second loader (was 2000)
  }

  // Step 2: Submit OTP and complete login with 3-second loader
  onSubmit(): void {
    if (!this.showOtpField) {
      // First step: validate user
      this.validateUser();
      return;
    }

    // Second step: verify OTP
    this.loading = true;
    this.error = '';

    // Get OTP from individual boxes
    const otp = this.getOtpFromBoxes();
    this.loginForm.get('otp')?.setValue(otp);

    if (this.loginForm.get('otp')?.invalid) {
      this.error = 'Please enter a valid 6-digit OTP';
      this.loading = false;
      return;
    }

    // Store userId in a local variable to satisfy TypeScript
    const userId = this.userId;
    if (!userId) {
      this.error = 'Session expired. Please try again.';
      this.loading = false;
      return;
    }

    // Show loader for 3 seconds before API call
    setTimeout(() => {
      this.authService.verifyOTP(userId, otp).subscribe({
        next: (response: any) => {
          this.loading = false;
          this.clearOtpTimer();
          this.clearSessionData();
          
          // Navigate to dashboard
          this.router.navigate([this.returnUrl]);
        },
        error: (error: any) => {
          this.loading = false;
          this.error = error.message || 'Invalid OTP';
          
          // Clear OTP boxes on error
          this.clearOtpBoxes();
        }
      });
    }, 3000); // Fixed: 3-second loader (was 2000)
  }

  // Resend OTP with 3-second loader
  resendOTP(): void {
    if (this.otpResendTimer > 0) return;

    // Store username in a local variable to satisfy TypeScript
    const username = this.username;
    if (!username) {
      this.error = 'Session expired. Please try again.';
      return;
    }

    // Show loading state for resend
    this.loading = true;
    
    // Show loader for 3 seconds before API call
    setTimeout(() => {
      this.authService.resendOTP(username).subscribe({
        next: (response: any) => {
          this.loading = false;
          this.startOtpResendTimer();
          this.error = '';
          console.log('OTP resent successfully:', response.otp);
          
          // Clear OTP boxes
          this.clearOtpBoxes();
          
          // Focus on first OTP input
          setTimeout(() => {
            if (this.otpInputs && this.otpInputs.first) {
              this.otpInputs.first.nativeElement.focus();
            }
          }, 100);
        },
        error: (error: any) => {
          this.loading = false;
          this.error = 'Failed to resend OTP. Please try again.';
        }
      });
    }, 3000); // 3-second loader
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
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = this.otpInputs.toArray()[index + 1].nativeElement;
      nextInput.focus();
    }
    
    // Update the full OTP value
    this.updateFullOtpValue();
  }

  // Handle OTP keydown events
  onOtpKeyDown(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;
    
    // Handle backspace
    if (event.key === 'Backspace' || event.key === 'Delete') {
      if (!input.value && index > 0) {
        const prevInput = this.otpInputs.toArray()[index - 1].nativeElement;
        prevInput.focus();
        prevInput.select();
      } else if (input.value) {
        input.value = '';
        this.updateFullOtpValue();
      }
    }
    
    // Handle arrow keys
    else if (event.key === 'ArrowLeft' && index > 0) {
      const prevInput = this.otpInputs.toArray()[index - 1].nativeElement;
      prevInput.focus();
      prevInput.select();
    }
    else if (event.key === 'ArrowRight' && index < 5) {
      const nextInput = this.otpInputs.toArray()[index + 1].nativeElement;
      nextInput.focus();
      nextInput.select();
    }
    
    // Only allow numbers and control keys
    else if (!/^\d$/.test(event.key) && 
             !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(event.key)) {
      event.preventDefault();
    }
  }

  // Get OTP from individual boxes
  getOtpFromBoxes(): string {
    if (!this.otpInputs) return '';
    
    const otpArray = this.otpInputs.toArray();
    return otpArray.map(input => input.nativeElement.value).join('');
  }

  // Update the full OTP value in form control
  updateFullOtpValue(): void {
    const fullOtp = this.getOtpFromBoxes();
    this.loginForm.get('otp')?.setValue(fullOtp);
  }

  // Clear OTP boxes
  clearOtpBoxes(): void {
    if (this.otpInputs) {
      this.otpInputs.forEach(input => {
        input.nativeElement.value = '';
      });
      this.loginForm.get('otp')?.setValue('');
    }
  }

  // Start OTP resend timer (60 seconds)
  private startOtpResendTimer(): void {
    this.otpResendTimer = 60;
    
    if (this.otpResendInterval) {
      clearInterval(this.otpResendInterval);
    }
    
    this.otpResendInterval = setInterval(() => {
      this.otpResendTimer--;
      
      if (this.otpResendTimer <= 0) {
        this.clearOtpTimer();
      }
    }, 1000);
  }

  private clearOtpTimer(): void {
    if (this.otpResendInterval) {
      clearInterval(this.otpResendInterval);
      this.otpResendInterval = null;
    }
    this.otpResendTimer = 0;
  }

  // Clear session data
  private clearSessionData(): void {
    sessionStorage.removeItem('tempUsername');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('otp_user_id');
    }
    this.clearOtpBoxes();
  }

  // Go back to username/password step
  goBack(): void {
    this.showOtpField = false;
    this.otpSent = false;
    this.userId = null;
    this.username = null;
    
    // Re-enable form controls
    this.loginForm.get('username')?.enable();
    this.loginForm.get('password')?.enable();
    
    // Reset recaptcha validation
    this.loginForm.get('recaptcha')?.setValidators([Validators.required]);
    this.loginForm.get('recaptcha')?.updateValueAndValidity();
    this.loginForm.get('recaptcha')?.setValue('');
    
    // Reset OTP validation
    this.loginForm.get('otp')?.clearValidators();
    this.loginForm.get('otp')?.updateValueAndValidity();
    this.loginForm.get('otp')?.setValue('');
    
    this.clearOtpTimer();
    this.clearOtpBoxes();
    this.clearSessionData();
  }

  // Helper method to mark all form controls as touched
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  get formControls() {
    return this.loginForm.controls;
  }

  // Clean up on component destruction
  ngOnDestroy(): void {
    this.clearOtpTimer();
  }
}