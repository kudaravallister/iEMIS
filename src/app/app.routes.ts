import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { MainLayout } from './shared/layout/main-layout/main-layout';

export const routes: Routes = [
  // Public routes
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login')
      .then(m => m.LoginComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./features/auth/forgot-password/forgot-password')
      .then(m => m.ForgotPassword)
  },

  // Protected routes
  {
    path: '',
    canActivate: [AuthGuard],
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard')
          .then(m => m.DashboardComponent)
      },
      {
        path: 'grave-registration',
        loadComponent: () => import('./features/grave-registration/grave-registration')
          .then(m => m.GraveRegistration)
      },
      {
        path: 'registration-records',
        loadComponent: () => import('./features/registration-records/registration-records')
          .then(m => m.RegistrationRecords)
      },
      {
        path: 'case-management',
        loadComponent: () => import('./features/case-management/case-management')
          .then(m => m.CaseManagement),
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN','SUPERADMIN'] } // Only ADMIN and SUPERADMIN
      },
      {
        path: 'master-data',
        loadComponent: () => import('./features/master-data-exhumation/master-data-exhumation')
          .then(m => m.MasterDataExhumation),
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN','SUPERADMIN'] } // Only ADMIN and SUPERADMIN
      },
      {
        path: 'manage-users',
        loadComponent: () => import('./features/manage-users/manage-users')
          .then(m => m.ManageUsers),
        canActivate: [RoleGuard],
        data: { roles: ['SUPERADMIN'] } // Only ADMIN
      },
      {
        path: 'manage-graves',
        loadComponent: () => import('./features/manage-graves/manage-graves')
          .then(m => m.ManageGraves),
        canActivate: [RoleGuard],
        data: { roles: ['SUPERADMIN'] } // Only ADMIN
      }
    ]
  }
];