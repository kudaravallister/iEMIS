import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface MenuItem {
  title: string;
  icon: string;
  route: string;
  roles: string[];
  children?: MenuItem[];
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

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.initializeMenu();
  }

  private initializeMenu(): void {
    const allMenuItems = [
      {
        title: 'Dashboard',
        icon: 'fas fa-tachometer-alt',
        route: '/dashboard',
        roles: ['admin', 'registrar', 'investigator', 'viewer']
      },
      {
        title: 'Grave Registration Form',
        icon: 'fas fa-edit',
        route: '/grave-registration',
        roles: ['admin', 'registrar'],
        // children: [
        //   {
        //     title: 'Form',
        //     icon: 'fas fa-file-alt',
        //     route: '/grave-registration/form',
        //     roles: ['admin', 'registrar']
        //   },
        //   {
        //     title: 'Registration Records',
        //     icon: 'fas fa-archive',
        //     route: '/grave-registration/records',
        //     roles: ['admin', 'registrar', 'investigator', 'viewer']
        //   }
        // ]
      },
      {
        title: 'Registration Records',
        icon: 'fas fa-tachometer-alt',
        route: '/registration-records',
        roles: ['admin', 'registrar', 'investigator', 'viewer']
      },
      {
        title: 'Case Management & Tracking',
        icon: 'fas fa-clipboard-list',
        route: '/case-management',
        roles: ['admin', 'registrar', 'investigator'],
      },
      {
        title: 'Master Data',
        icon: 'fas fa-database',
        route: '/master-data',
        roles: ['admin', 'registrar'],
      }
    ];

    // Filter menu items based on user role
    // TEMP: show all menu items, ignore roles
    this.menuItems = allMenuItems.map(item => ({
      ...item,
      // children: item.children ?? []
    }));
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

  hasActiveChild(item: MenuItem): boolean {
    if (!item.children) return false;
    return item.children.some(child =>
      this.router.isActive(child.route, { paths: 'exact', queryParams: 'ignored', fragment: 'ignored', matrixParams: 'ignored' })
    );
  }

  isActive(item: MenuItem): boolean {
    return this.router.isActive(item.route, false) || this.hasActiveChild(item);
  }
}