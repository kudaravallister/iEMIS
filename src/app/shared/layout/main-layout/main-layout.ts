import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header';
import { SidebarComponent } from '../sidebar/sidebar';
import { FooterComponent } from '../footer/footer';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, SidebarComponent, FooterComponent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout implements AfterViewInit {
  @ViewChild(SidebarComponent) sidebar!: SidebarComponent;
  sidebarCollapsed = false;

  ngAfterViewInit(): void {
    // Initialize sidebar state after view is ready
    if (this.sidebar) {
      this.sidebarCollapsed = this.sidebar.isCollapsed;
      
      // Listen for sidebar toggle events
      // You can use an event emitter in sidebar component for better approach
    }
  }

  // Getter to safely check sidebar state
  get isSidebarCollapsed(): boolean {
    return this.sidebar ? this.sidebar.isCollapsed : false;
  }
}