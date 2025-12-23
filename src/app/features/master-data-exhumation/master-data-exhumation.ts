import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { addDays, format, subDays } from 'date-fns';
import {
  Chart,
  ChartConfiguration,
  ChartData,
  ChartType,
  ChartTypeRegistry
} from 'chart.js/auto';

type DoughnutChart = Chart<'doughnut'>;
type BarChart = Chart<'bar'>;

@Component({
  selector: 'app-master-data-exhumation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './master-data-exhumation.html',
  styleUrls: ['./master-data-exhumation.scss']
})
export class MasterDataExhumation implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('distributionChart') distributionChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barChart') barChartRef!: ElementRef<HTMLCanvasElement>;

  private distributionChart!: DoughnutChart;
  private barChart!: BarChart;

  // Date range
  fromDate: string = '';
  toDate: string = '';

  // Search
  searchTerm: string = '';

  // Distribution data
  distributionData = {
    niche: 83.0,
    sea: 8.7,
    inland: 8.3
  };

  // Daily breakdown table data
  dailyBreakdown = [
    { date: '05-Jan-26', niche: 15, inland: 3, sea: 2, total: 20 },
    { date: '06-Jan-26', niche: 15, inland: 5, sea: 0, total: 20 },
    { date: '07-Jan-26', niche: 15, inland: 2, sea: 3, total: 20 },
    { date: '08-Jan-26', niche: 15, inland: 0, sea: 5, total: 20 },
    { date: '09-Jan-26', niche: 15, inland: 0, sea: 0, total: 15 },
    { date: '10-Jan-26', niche: 15, inland: 0, sea: 0, total: 15 },
    { date: '11-Jan-26', niche: 16, inland: 0, sea: 0, total: 16 }
  ];

  // Total services
  totalServices = {
    niche: 171,
    inland: 17,
    sea: 18,
    total: 206
  };

  // Exhumation locations data
  exhumationLocations = [
    { location: '3A', normal: 8, fullBody: 2, total: 10 },
    { location: '3B', normal: 6, fullBody: 1, total: 7 },
    { location: '3C', normal: 4, fullBody: 1, total: 5 },
    { location: '3D', normal: 2, fullBody: 0, total: 2 },
    { location: '3E', normal: 3, fullBody: 1, total: 4 },
    { location: '1JE', normal: 5, fullBody: 2, total: 7 },
    { location: '1JF', normal: 4, fullBody: 1, total: 5 },
    { location: '1JG', normal: 6, fullBody: 2, total: 8 },
    { location: '1Y', normal: 3, fullBody: 1, total: 4 },
    { location: '1B', normal: 2, fullBody: 0, total: 2 },
    { location: '1g', normal: 4, fullBody: 1, total: 5 }
  ];

  // Summary
  summary = {
    normalTotal: 47,
    fullBodyTotal: 12,
    grandTotal: 59
  };

  // Chart data - ✅ Properly typed for Angular 20 + Chart.js 4
  distributionChartData: ChartData<'doughnut'> = {
    labels: ['Niche', 'Ash Scattering - Sea', 'Ash Scattering - Inland'],
    datasets: [
      {
        data: [83.0, 8.7, 8.3],
        backgroundColor: ['#3B82F6', '#10B981', '#8B5CF6'],
        hoverBackgroundColor: ['#2563EB', '#059669', '#7C3AED'],
        borderWidth: 2,
        borderColor: '#FFFFFF'
      }
    ]
  };

  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        label: 'Normal Exhumation',
        data: [],
        backgroundColor: '#3B82F6',
        borderColor: '#2563EB',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false
      },
      {
        label: 'Full Body/Coffins',
        data: [],
        backgroundColor: '#EF4444',
        borderColor: '#DC2626',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false
      }
    ]
  };

  constructor() {
    this.calculateSummary();
    this.initializeBarChartData();
  }

  ngOnInit(): void {
    // Set default date range (last 7 days)
    const today = new Date();
    this.toDate = format(today, 'yyyy-MM-dd');
    this.fromDate = format(subDays(today, 7), 'yyyy-MM-dd');
  }

  ngAfterViewInit(): void {
    this.createDistributionChart();
    this.createBarChart();
  }

  ngOnDestroy(): void {
    // Destroy charts to prevent memory leaks
    if (this.distributionChart) {
      this.distributionChart.destroy();
    }
    if (this.barChart) {
      this.barChart.destroy();
    }
  }

  private createDistributionChart(): void {
    const ctx = this.distributionChartRef.nativeElement.getContext('2d')!;

    // ✅ FIXED: Properly typed ChartConfiguration<'doughnut'> with cutout at root level
    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: this.distributionChartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        // ✅ cutout is now correctly placed at root of options (doughnut-specific)
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const label = context.label || '';
                const value = context.parsed as number;
                return `${label}: ${value}`;
              }
            }
          }
        }
      }
    };

    this.distributionChart = new Chart(ctx, config);
  }

  private createBarChart(): void {
    const ctx = this.barChartRef.nativeElement.getContext('2d')!;

    // ✅ Properly typed ChartConfiguration<'bar'>
    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: this.barChartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              font: {
                size: 11
              }
            }
          },
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 2,
              font: {
                size: 11
              }
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              pointStyle: 'rect',
              padding: 20
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            padding: 12,
            cornerRadius: 6
          }
        }
      }
    };

    this.barChart = new Chart(ctx, config);
  }

  initializeBarChartData(): void {
    const labels = this.exhumationLocations.map(loc => loc.location);
    const normalData = this.exhumationLocations.map(loc => loc.normal);
    const fullBodyData = this.exhumationLocations.map(loc => loc.fullBody);

    this.barChartData.labels = labels;
    this.barChartData.datasets[0].data = normalData;
    this.barChartData.datasets[1].data = fullBodyData;
  }

  calculateSummary(): void {
    const normalSum = this.exhumationLocations.reduce((sum, loc) => sum + loc.normal, 0);
    const fullBodySum = this.exhumationLocations.reduce((sum, loc) => sum + loc.fullBody, 0);
    const grandSum = this.exhumationLocations.reduce((sum, loc) => sum + loc.total, 0);

    this.summary = {
      normalTotal: normalSum,
      fullBodyTotal: fullBodySum,
      grandTotal: grandSum
    };
  }

  search(): void {
    console.log('Searching for:', this.searchTerm);
    // Implement search logic here
  }

  applyDateFilter(): void {
    console.log('Date range:', this.fromDate, 'to', this.toDate);
    // Implement date filter logic here
  }

  exportData(): void {
    const data = {
      distributionData: this.distributionData,
      dailyBreakdown: this.dailyBreakdown,
      totalServices: this.totalServices,
      exhumationLocations: this.exhumationLocations,
      summary: this.summary
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `exhumation-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
    console.log('Exporting data...');
  }

  getDailyTotal(): number {
    return this.dailyBreakdown.reduce((sum, day) => sum + day.total, 0);
  }

  formatDate(date: string): string {
    return format(new Date(date), 'dd-MMM-yy');
  }
}
