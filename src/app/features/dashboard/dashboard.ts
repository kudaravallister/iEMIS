
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface DailyReport {
  date: string;
  gravesExhumed: number;
  incidents: number;
  manpower: number;
}

interface GeospatialBlock {
  name: string;
  status: 'completed' | 'in-progress' | 'not-started';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent implements OnInit {
  dailyReports: DailyReport[] = [
    { date: '12-Nov-2025', gravesExhumed: 12, incidents: 0, manpower: 8 },
    { date: '11-Nov-2025', gravesExhumed: 15, incidents: 1, manpower: 10 },
    { date: '10-Nov-2025', gravesExhumed: 8, incidents: 0, manpower: 6 },
    { date: '09-Nov-2025', gravesExhumed: 20, incidents: 2, manpower: 12 },
  ];

  geospatialBlocks: GeospatialBlock[] = [
    { name: 'BLK 18', status: 'completed' },
    { name: 'BLK 17', status: 'completed' },
    { name: 'BLK 14E', status: 'in-progress' },
    { name: 'BLK 14F', status: 'in-progress' },
    { name: 'BLK 3B', status: 'not-started' },
    { name: 'BLK 3A', status: 'not-started' },
    { name: 'BLK 3E', status: 'not-started' },
    { name: 'BLK 3D', status: 'not-started' },
  ];

  currentTime: string = '03:56 pm';
  currentDate: string = '12 Nov 2025';
  weatherCity: string = 'Singapore';
  weatherTemp: number = 24;

  constructor() {}

  ngOnInit(): void {
    this.updateDateTime();
  }

  updateDateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    
    this.currentDate = now.toLocaleDateString('en-US', { 
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  getBlockClasses(status: string): string {
    switch(status) {
      case 'completed':
        return 'bg-green-100 border border-green-200 text-green-800 hover:bg-green-200';
      case 'in-progress':
        return 'bg-yellow-100 border border-yellow-200 text-yellow-800 hover:bg-yellow-200';
      case 'not-started':
        return 'bg-gray-100 border border-gray-200 text-gray-800 hover:bg-gray-200';
      default:
        return 'bg-gray-100 border border-gray-200 text-gray-800';
    }
  }

  refreshDashboard(): void {
    this.updateDateTime();
    // In a real app, you would fetch fresh data here
    console.log('Dashboard refreshed');
  }
}
