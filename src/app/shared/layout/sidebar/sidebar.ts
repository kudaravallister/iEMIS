import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface MenuItem {
  title: string;
  icon: string;
  route: string;
  roles: string[]; // Array of allowed roles
  children?: MenuItem[]; // Added back for HTML compatibility
  expanded?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class SidebarComponent implements OnInit {
  menuItems: MenuItem[] = [];
  isCollapsed = false;
  private currentUserRole: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.initializeMenu();
  }

  private initializeMenu(): void {
    // Get current user role
    const user = this.authService.getCurrentUser();
    this.currentUserRole = user?.role || '';
    
    // Define all menu items with their allowed roles
    const allMenuItems: MenuItem[] = [
      {
        title: 'Dashboard',
        icon: 'fas fa-tachometer-alt',
        route: '/dashboard',
        roles: ['ADMIN', 'OFFICER', 'VIEWER'] // All roles can see dashboard
      },
      {
        title: 'Grave Registration Form',
        icon: 'fas fa-edit',
        route: '/grave-registration',
        roles: ['ADMIN', 'OFFICER', 'VIEWER'] // Officer and Staff can see
      },
      {
        title: 'Registration Records',
        icon: 'fas fa-archive',
        route: '/registration-records',
        roles: ['ADMIN', 'OFFICER', 'VIEWER'] // Officer and Staff can see
      },
      {
        title: 'Case Management & Tracking',
        icon: 'fas fa-clipboard-list',
        route: '/case-management',
        roles: ['ADMIN'] // Only Admin can see
      },
      {
        title: 'Master Data',
        icon: 'fas fa-database',
        route: '/master-data',
        roles: ['ADMIN'] // Only Admin can see
      },
      {
        title: 'Manage Users',
        icon: 'fas fa-users-cog',
        route: '/manage-users',
        roles: ['ADMIN'] // Only Admin can see
      },
      {
        title: 'Manage Graves',
        icon: 'fas fa-tombstone',
        route: '/manage-graves',
        roles: ['ADMIN'] // Only Admin can see
      }
    ];

    // Filter menu items based on user role
    if (user?.username === 'super') {
      // Special case for "super" user (username-based, not role-based)
      this.menuItems = allMenuItems.filter(item => 
        item.route === '/dashboard' || 
        item.route === '/manage-users' || 
        item.route === '/manage-graves'
      );
    } else if (this.currentUserRole === 'ADMIN') {
      // Admin sees all except special super-only items
      this.menuItems = allMenuItems.filter(item => 
        item.route !== '/manage-users' && 
        item.route !== '/manage-graves'
      );
    } else if (this.currentUserRole === 'OFFICER') {
      // Officer sees Dashboard, Registration Form, Registration Records
      this.menuItems = allMenuItems.filter(item => 
        item.route === '/dashboard' || 
        item.route === '/grave-registration' || 
        item.route === '/registration-records'
      );
    } else if (this.currentUserRole === 'VIEWER') {
      // Staff (VIEWER) sees Dashboard, Registration Form, Registration Records
      this.menuItems = allMenuItems.filter(item => 
        item.route === '/dashboard' || 
        item.route === '/grave-registration' || 
        item.route === '/registration-records'
      );
    } else {
      // Default fallback
      this.menuItems = allMenuItems.filter(item => item.roles.includes(this.currentUserRole));
    }
  }

  toggleMenu(item: MenuItem): void {
    if (item.children && item.children.length > 0) {
      // has submenu → just toggle expand
      item.expanded = !item.expanded;
    } else if (item.route) {
      // no submenu → navigate
      this.router.navigate([item.route]);
    }
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  isActive(item: MenuItem): boolean {
    return this.router.isActive(item.route, false);
  }
}