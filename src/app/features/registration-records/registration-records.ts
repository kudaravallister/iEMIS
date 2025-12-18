
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';

interface RegistrationRecord {
  sn: number;
  block: string;
  plot: string;
  doe: Date;
  nameOfDeceased: string;
  nameOfNOK: string;
  relationship: string;
  contact: string;
  status: 'pending' | 'approved' | 'rejected';
}

@Component({
  selector: 'app-registration-records',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registration-records.html',
  styleUrls: ['./registration-records.scss'],
  providers: [DatePipe]
})
export class RegistrationRecords implements OnInit {
  // Mock data based on the image
  allRecords: RegistrationRecord[] = [
    { sn: 1, block: '14E', plot: '1234', doe: new Date('2025-11-07'), nameOfDeceased: 'Tan Ah Kow', nameOfNOK: 'Tan Ah Lim', relationship: 'Brother', contact: '82332321', status: 'approved' },
    { sn: 2, block: '17', plot: '231', doe: new Date('2025-11-07'), nameOfDeceased: 'Ah Beng', nameOfNOK: 'Ah Llow', relationship: 'Father', contact: '84965778', status: 'approved' },
    { sn: 3, block: '22A', plot: '456', doe: new Date('2025-11-10'), nameOfDeceased: 'Lee Ming Wei', nameOfNOK: 'Lee Hui Ling', relationship: 'Daughter', contact: '91234567', status: 'approved' },
    { sn: 4, block: '9C', plot: '789', doe: new Date('2025-11-11'), nameOfDeceased: 'Kumar Rajan', nameOfNOK: 'Kumar Priya', relationship: 'Wife', contact: '98765432', status: 'pending' },
    { sn: 5, block: '12B', plot: '345', doe: new Date('2025-11-12'), nameOfDeceased: 'Mohamed Ali', nameOfNOK: 'Fatimah Binti', relationship: 'Sister', contact: '87654321', status: 'rejected' },
    { sn: 6, block: '5A', plot: '567', doe: new Date('2025-11-13'), nameOfDeceased: 'Chen Wei', nameOfNOK: 'Chen Li', relationship: 'Son', contact: '81234567', status: 'approved' },
    { sn: 7, block: '8D', plot: '890', doe: new Date('2025-11-14'), nameOfDeceased: 'David Smith', nameOfNOK: 'Sarah Smith', relationship: 'Wife', contact: '83456789', status: 'pending' },
    { sn: 8, block: '3F', plot: '123', doe: new Date('2025-11-15'), nameOfDeceased: 'Wong Mei Ling', nameOfNOK: 'Wong Ah Seng', relationship: 'Brother', contact: '84567890', status: 'approved' },
    { sn: 9, block: '11G', plot: '456', doe: new Date('2025-11-16'), nameOfDeceased: 'Rajesh Kumar', nameOfNOK: 'Priya Devi', relationship: 'Daughter', contact: '85678901', status: 'pending' },
    { sn: 10, block: '6H', plot: '789', doe: new Date('2025-11-17'), nameOfDeceased: 'Lim Poh Huat', nameOfNOK: 'Lim Ah Moi', relationship: 'Sister', contact: '86789012', status: 'approved' },
  ];

  filteredRecords: RegistrationRecord[] = [];
  searchTerm: string = '';
  selectedFilter: string = 'all';
  isLoading: boolean = false;

  // Pagination
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 1;

  // Sorting
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Stats
  stats = {
    totalRecords: 1247,
    pendingReview: 42,
    approved: 856,
    rejected: 12
  };

  constructor(private datePipe: DatePipe) {}

  ngOnInit() {
    this.filterRecords();
    this.calculateStats();
  }

  filterRecords() {
    let filtered = [...this.allRecords];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(record =>
        record.nameOfDeceased.toLowerCase().includes(term) ||
        record.nameOfNOK.toLowerCase().includes(term) ||
        record.block.toLowerCase().includes(term) ||
        record.plot.toLowerCase().includes(term) ||
        record.relationship.toLowerCase().includes(term)
      );
    }

    // Apply status filter
    if (this.selectedFilter !== 'all') {
      filtered = filtered.filter(record => record.status === this.selectedFilter);
    }

    this.filteredRecords = filtered;
    this.currentPage = 1; // Reset to first page when filtering
    this.calculateStats();
  }

  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredRecords.sort((a, b) => {
      let aValue = (a as any)[column];
      let bValue = (b as any)[column];

      if (column === 'doe') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getPageNumbers(): number[] {
    const totalPages = Math.ceil(this.filteredRecords.length / this.pageSize);
    const pages: number[] = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  nextPage() {
    if (this.currentPage * this.pageSize < this.filteredRecords.length) {
      this.currentPage++;
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  goToPage(page: number) {
    this.currentPage = page;
  }

  onPageSizeChange() {
    this.currentPage = 1;
  }

  getRelationshipClass(relationship: string): string {
    const classes: {[key: string]: string} = {
      'Brother': 'bg-blue-100 text-blue-800',
      'Father': 'bg-purple-100 text-purple-800',
      'Mother': 'bg-pink-100 text-pink-800',
      'Wife': 'bg-red-100 text-red-800',
      'Husband': 'bg-indigo-100 text-indigo-800',
      'Daughter': 'bg-green-100 text-green-800',
      'Son': 'bg-teal-100 text-teal-800',
      'Sister': 'bg-yellow-100 text-yellow-800'
    };
    
    return classes[relationship] || 'bg-gray-100 text-gray-800';
  }

  refreshData() {
    this.isLoading = true;
    // Simulate API call
    setTimeout(() => {
      this.filterRecords();
      this.calculateStats();
      this.isLoading = false;
    }, 1000);
  }

  calculateStats() {
    this.stats.totalRecords = this.allRecords.length;
    this.stats.pendingReview = this.allRecords.filter(r => r.status === 'pending').length;
    this.stats.approved = this.allRecords.filter(r => r.status === 'approved').length;
    this.stats.rejected = this.allRecords.filter(r => r.status === 'rejected').length;
  }

  viewRecord(record: RegistrationRecord) {
    alert(`Viewing record: ${record.nameOfDeceased}\nBlock: ${record.block}, Plot: ${record.plot}`);
  }

  editRecord(record: RegistrationRecord) {
    alert(`Editing record: ${record.nameOfDeceased}`);
  }

  deleteRecord(record: RegistrationRecord) {
    if (confirm(`Are you sure you want to delete the record for ${record.nameOfDeceased}?`)) {
      const index = this.allRecords.findIndex(r => r.sn === record.sn);
      if (index > -1) {
        this.allRecords.splice(index, 1);
        this.filterRecords();
        alert('Record deleted successfully');
      }
    }
  }

  approveRecord(record: RegistrationRecord) {
    if (confirm(`Approve registration for ${record.nameOfDeceased}?`)) {
      record.status = 'approved';
      this.filterRecords();
      alert('Record approved successfully');
    }
  }

  exportToExcel() {
    // In a real app, this would generate an Excel file
    const dataStr = JSON.stringify(this.filteredRecords, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `registration_records_${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    alert(`Exported ${this.filteredRecords.length} records`);
  }

  // Helper for Math.min in template
  Math = Math;
}
