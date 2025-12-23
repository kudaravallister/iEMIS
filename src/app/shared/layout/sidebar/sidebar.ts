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
  imports: [CommonModule, RouterModule],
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
  ) {}

  ngOnInit(): void {
    this.initializeMenu();
  }

  private initializeMenu(): void {
    // Get current user role
    const user = this.authService.getCurrentUser();
    this.currentUserRole = user?.role || '';

    // Define ALL menu items with their allowed roles
    const allMenuItems: MenuItem[] = [
      {
        title: 'Dashboard',
        icon: 'fas fa-tachometer-alt',
        route: 'dashboard',
        roles: ['SUPERADMIN', 'ADMIN', 'OFFICER', 'STAFF'] // All roles can see dashboard
      },
      {
        title: 'Grave Registration',
        icon: 'fas fa-edit',
        route: 'grave-registration',
        roles: ['SUPERADMIN', 'ADMIN', 'OFFICER', 'STAFF']
      },
      {
        title: 'Registration Records',
        icon: 'fas fa-archive',
        route: 'registration-records',
        roles: ['SUPERADMIN', 'ADMIN', 'OFFICER', 'STAFF']
      },
      {
        title: 'Case Management',
        icon: 'fas fa-clipboard-list',
        route: 'case-management',
        roles: ['SUPERADMIN', 'ADMIN'] // Only Super Admin + Admin
      },
      {
        title: 'Master Data',
        icon: 'fas fa-database',
        route: 'master-data',
        roles: ['SUPERADMIN', 'ADMIN'] // Only Super Admin + Admin
      },
      {
        title: 'Manage Users',
        icon: 'fas fa-users-cog',
        route: 'manage-users',
        roles: ['SUPERADMIN'] // Only Super Admin
      },
      {
        title: 'Manage Graves',
        icon: 'fas fa-layer-group',
        route: 'manage-graves',
        roles: ['SUPERADMIN'] // Only Super Admin
      }
    ];

    // ✅ EXACTLY AS REQUESTED - Filter based on role
    if (this.currentUserRole === 'SUPERADMIN') {
      // Super Admin: Show ALL menu items
      this.menuItems = allMenuItems;
    } else if (this.currentUserRole === 'ADMIN') {
      // Admin: Dashboard, Grave-Registration, Registration-Records, Case-Management, Master-Data
      this.menuItems = allMenuItems.filter(item =>
        ['dashboard', 'grave-registration', 'registration-records', 'case-management', 'master-data'].includes(item.route)
      );
    } else if (this.currentUserRole === 'OFFICER') {
      // Officer: Dashboard, Grave-Registration, Registration-Records
      this.menuItems = allMenuItems.filter(item =>
        ['dashboard', 'grave-registration', 'registration-records'].includes(item.route)
      );
    } else if (this.currentUserRole === 'STAFF') {
      // Staff: Dashboard, Grave-Registration, Registration-Records
      this.menuItems = allMenuItems.filter(item =>
        ['dashboard', 'grave-registration', 'registration-records'].includes(item.route)
      );
    } else {
      // Default: No access or unknown role
      this.menuItems = [];
    }
  }

  toggleMenu(item: MenuItem): void {
    if (item.children && item.children.length > 0) {
      // Has submenu - just toggle expand
      item.expanded = !item.expanded;
    } else if (item.route) {
      // No submenu - navigate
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
