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

      // Grave Registration Form
      {
        path: 'grave-registration',
        loadComponent: () => import('./features/grave-registration/grave-registration')
          .then(m => m.GraveRegistration)
      },

      // Registration Records
      {
        path: 'registration-records',
        loadComponent: () => import('./features/registration-records/registration-records')
          .then(m => m.RegistrationRecords)
      },

      //Case Management
      {
        path: 'case-management',
        loadComponent: () => import('./features/case-management/case-management')
          .then(m => m.CaseManagement)
      },

      //Case Management
      {
        path: 'master-data',
        loadComponent: () => import('./features/master-data-exhumation/master-data-exhumation')
          .then(m => m.MasterDataExhumation)
      },

      // // Case Management
      // {
      //   path: 'case-management',
      //   children: [
      //     { path: '', redirectTo: 'tracking', pathMatch: 'full' },
      //     {
      //       path: 'tracking',
      //       loadComponent: () => import('./features/case-management/case-management')
      //         .then(m => m.CaseManagement),
      //       canActivate: [RoleGuard],
      //       data: { roles: ['admin', 'investigator'] }
      //     }
      //   ]
      // },

      // // Master Data & Reports
      // {
      //   path: 'master-data',
      //   children: [
      //     {
      //       path: 'exhumation-charts',
      //       loadComponent: () => import('./features/master-data-exhumation/master-data-exhumation')
      //         .then(m => m.MasterDataExhumation),
      //       canActivate: [RoleGuard],
      //       data: { roles: ['admin', 'investigator'] }
      //     }
      //   ]
      // },

      // // Error routes
      // { path: 'unauthorized', redirectTo: 'login' },
      // { path: '**', redirectTo: 'dashboard' }
    ]
  }
];