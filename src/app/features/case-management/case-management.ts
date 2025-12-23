import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Case, CaseFilter, CaseStats } from '../../core/models/case.model';

@Component({
  selector: 'app-case-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './case-management.html',
  styleUrls: ['./case-management.scss'],
  providers: [DatePipe]
})
export class CaseManagement implements OnInit {
  @ViewChild('caseModal') caseModal!: ElementRef;

  cases: Case[] = [];
  filteredCases: Case[] = [];
  selectedCase: Case | null = null;
  isEditing: boolean = false;
  showFilters: boolean = false;
  selectAllChecked: boolean = false;
  selectedCases: Set<number> = new Set();

  // Filter properties
  filter: CaseFilter = {};
  searchTerm: string = '';

  // Status options
  statusOptions = [
    { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
    { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' }
  ];

  // Plot type options
  plotTypeOptions = [
    { value: 'MPP/SPP', label: 'MPP/SPP' },
    { value: 'MPP', label: 'MPP' },
    { value: 'SPP', label: 'SPP' }
  ];

  // Block options (extracted from mock data)
  blockOptions: string[] = [];

  // Priority options
  priorityOptions = [
    { value: 'low', label: 'Low', color: 'bg-gray-100 text-gray-800' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800' },
    { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-800' }
  ];

  // Statistics
  stats: CaseStats = {
    total: 0,
    pending: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
    urgent: 0
  };

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;

  // Mock data - updated to match image
  private mockCases: Case[] = [
    {
      id: 1,
      caseNumber: 'CASE-2024-001',
      graveId: 101,
      deceasedName: 'Tan Ah Kow',
      caseType: 'exhumation',
      status: 'completed',
      priority: 'medium',
      assignedTo: 1,
      assignedToName: 'John Smith',
      openedDate: new Date('2024-11-01'),
      exhumationDate: new Date('2024-11-07'),
      exhumationTime: '32',
      closedDate: new Date('2024-11-10'),
      description: 'Exhumation for family reburial',
      findings: 'Grave in good condition',
      recommendations: 'Proceed with relocation',
      createdAt: new Date('2024-11-01'),
      createdBy: 1,
      createdByName: 'Admin',
      plotNumber: '1234',
      blockNumber: '1JE',
      nextOfKin: 'Tan Ah Lim',
      contactNumber: '82332321',
      relationship: 'Brother',
      plotType: 'MPP/SPP',
      lastUpdated: new Date('2024-11-10')
    },
    {
      id: 2,
      caseNumber: 'CASE-2024-002',
      graveId: 102,
      deceasedName: 'Ah Beng',
      caseType: 'exhumation',
      status: 'in_progress',
      priority: 'high',
      assignedTo: 2,
      assignedToName: 'Sarah Chen',
      openedDate: new Date('2024-11-05'),
      exhumationDate: new Date('2024-11-07'),
      exhumationTime: '45',
      description: 'Investigation of possible misidentification',
      findings: 'Documentation mismatch detected',
      createdAt: new Date('2024-11-05'),
      createdBy: 1,
      createdByName: 'Admin',
      plotNumber: '231',
      blockNumber: '17',
      nextOfKin: 'Ah Liow',
      contactNumber: '84965778',
      relationship: 'Father',
      plotType: 'MPP/SPP',
      lastUpdated: new Date('2024-11-12')
    },
    {
      id: 3,
      caseNumber: 'CASE-2024-003',
      graveId: 103,
      deceasedName: 'Lee Mei Ling',
      caseType: 'exhumation',
      status: 'pending',
      priority: 'urgent',
      assignedTo: 3,
      assignedToName: 'Raj Patel',
      openedDate: new Date('2024-11-10'),
      exhumationDate: new Date('2024-11-08'),
      exhumationTime: '38',
      description: 'Urgent relocation due to construction',
      createdAt: new Date('2024-11-10'),
      createdBy: 2,
      createdByName: 'John Smith',
      plotNumber: '567',
      blockNumber: '1JE',
      nextOfKin: 'Lee Wei Ming',
      contactNumber: '91234567',
      relationship: 'Mother',
      plotType: 'MPP/SPP',
      lastUpdated: new Date('2024-11-10')
    },
    {
      id: 4,
      caseNumber: 'CASE-2024-004',
      graveId: 104,
      deceasedName: 'Kumar Raj',
      caseType: 'exhumation',
      status: 'cancelled',
      priority: 'low',
      openedDate: new Date('2024-11-12'),
      exhumationDate: new Date('2024-11-10'),
      exhumationTime: '41',
      description: 'Family requested cancellation',
      createdAt: new Date('2024-11-12'),
      createdBy: 1,
      createdByName: 'Admin',
      plotNumber: '445',
      blockNumber: '22',
      nextOfKin: 'Kumar Samy',
      contactNumber: '87654321',
      relationship: 'Son',
      plotType: 'MPP/SPP',
      lastUpdated: new Date('2024-11-15')
    },
    {
      id: 5,
      caseNumber: 'CASE-2024-005',
      graveId: 105,
      deceasedName: 'Wong Siew Lan',
      caseType: 'exhumation',
      status: 'completed',
      priority: 'medium',
      assignedTo: 1,
      assignedToName: 'John Smith',
      openedDate: new Date('2024-11-15'),
      exhumationDate: new Date('2024-11-12'),
      exhumationTime: '29',
      description: 'Exhumation for investigation',
      createdAt: new Date('2024-11-15'),
      createdBy: 3,
      createdByName: 'Raj Patel',
      plotNumber: '789',
      blockNumber: '18A',
      nextOfKin: 'Wong Kim Hock',
      contactNumber: '93456789',
      relationship: 'Daughter',
      plotType: 'MPP/SPP',
      lastUpdated: new Date('2024-11-16')
    }
  ];

  constructor(private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.cases = [...this.mockCases];
    this.filteredCases = [...this.cases];
    this.updateStats();
    this.updatePagination();
    this.extractBlockOptions();
  }

  extractBlockOptions(): void {
    const blocks = new Set(this.cases.map(c => c.blockNumber).filter(Boolean) as string[]);
    this.blockOptions = Array.from(blocks).sort();
  }

  applyFilters(): void {
    let filtered = [...this.cases];

    // Apply search term
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(c =>
        c.caseNumber.toLowerCase().includes(term) ||
        c.deceasedName.toLowerCase().includes(term) ||
        (c.plotNumber?.toLowerCase() || '').includes(term) ||
        (c.blockNumber?.toLowerCase() || '').includes(term) ||
        (c.nextOfKin?.toLowerCase() || '').includes(term) ||
        (c.contactNumber?.toLowerCase() || '').includes(term)
      );
    }

    // Apply block filter
    if (this.filter.blockNumber) {
      filtered = filtered.filter(c => c.blockNumber === this.filter.blockNumber);
    }

    // Apply plot type filter - FIXED
    if (this.filter.plotType) {
      filtered = filtered.filter(c => c.plotType === this.filter.plotType);
    }

    // Apply status filter
    if (this.filter.status) {
      filtered = filtered.filter(c => c.status === this.filter.status);
    }

    // Apply date range filter
    if (this.filter.dateFrom) {
      filtered = filtered.filter(c => new Date(c.openedDate) >= new Date(this.filter.dateFrom!));
    }
    if (this.filter.dateTo) {
      filtered = filtered.filter(c => new Date(c.openedDate) <= new Date(this.filter.dateTo!));
    }

    this.filteredCases = filtered;
    this.currentPage = 1;
    this.updatePagination();
    this.selectedCases.clear();
    this.selectAllChecked = false;
  }

  clearFilters(): void {
    this.filter = {};
    this.searchTerm = '';
    this.filteredCases = [...this.cases];
    this.currentPage = 1;
    this.updatePagination();
    this.selectedCases.clear();
    this.selectAllChecked = false;
  }

  updateStats(): void {
    this.stats = {
      total: this.cases.length,
      pending: this.cases.filter(c => c.status === 'pending').length,
      in_progress: this.cases.filter(c => c.status === 'in_progress').length,
      completed: this.cases.filter(c => c.status === 'completed').length,
      cancelled: this.cases.filter(c => c.status === 'cancelled').length,
      urgent: this.cases.filter(c => c.priority === 'urgent').length
    };
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredCases.length / this.itemsPerPage);
  }

  get paginatedCases(): Case[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredCases.slice(start, end);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  toggleSelectAll(event: any): void {
    this.selectAllChecked = event.target.checked;
    if (this.selectAllChecked) {
      this.paginatedCases.forEach(c => this.selectedCases.add(c.id));
    } else {
      this.selectedCases.clear();
    }
  }

  toggleCaseSelection(caseId: number): void {
    if (this.selectedCases.has(caseId)) {
      this.selectedCases.delete(caseId);
    } else {
      this.selectedCases.add(caseId);
    }

    // Update select all checkbox
    this.selectAllChecked = this.paginatedCases.every(c => this.selectedCases.has(c.id));
  }

  viewCase(caseItem: Case): void {
    this.selectedCase = { ...caseItem };
    this.isEditing = false;
    this.openModal();
  }

  editCase(caseItem: Case): void {
    this.selectedCase = { ...caseItem };
    this.isEditing = true;
    this.openModal();
  }

  createNewCase(): void {
    this.selectedCase = {
      id: 0,
      caseNumber: `EXH-${new Date().getFullYear()}-${(this.cases.length + 1).toString().padStart(3, '0')}`,
      graveId: 0,
      deceasedName: '',
      caseType: 'exhumation',
      status: 'pending',
      priority: 'medium',
      openedDate: new Date(),
      exhumationDate: new Date(),
      description: '',
      createdAt: new Date(),
      createdBy: 1,
      blockNumber: '',
      plotNumber: '',
      nextOfKin: '',
      contactNumber: '',
      plotType: 'MPP/SPP'
    };
    this.isEditing = true;
    this.openModal();
  }

  markAsCompleted(caseItem: Case): void {
    if (confirm('Mark this exhumation as completed?')) {
      const index = this.cases.findIndex(c => c.id === caseItem.id);
      if (index !== -1) {
        this.cases[index].status = 'completed';
        this.cases[index].closedDate = new Date();
        this.cases[index].lastUpdated = new Date();
        this.filteredCases = [...this.cases];
        this.updateStats();
      }
    }
  }

  saveCase(): void {
    if (this.selectedCase) {
      // Validate required fields
      if (!this.selectedCase.deceasedName || !this.selectedCase.blockNumber ||
        !this.selectedCase.plotNumber || !this.selectedCase.nextOfKin ||
        !this.selectedCase.contactNumber) {
        alert('Please fill in all required fields (marked with *)');
        return;
      }

      if (this.isEditing) {
        if (this.selectedCase.id === 0) {
          // New case
          this.selectedCase.id = Math.max(...this.cases.map(c => c.id)) + 1;
          this.selectedCase.createdAt = new Date();
          this.selectedCase.caseType = 'exhumation';
          this.cases.push(this.selectedCase);
        } else {
          // Update existing case
          const index = this.cases.findIndex(c => c.id === this.selectedCase!.id);
          if (index !== -1) {
            this.selectedCase.lastUpdated = new Date();
            this.cases[index] = { ...this.selectedCase };
          }
        }
        this.filteredCases = [...this.cases];
        this.updateStats();
        this.updatePagination();
        this.extractBlockOptions();
      }
      this.closeModal();
    }
  }

  deleteCase(caseId: number): void {
    if (confirm('Are you sure you want to delete this exhumation record?')) {
      this.cases = this.cases.filter(c => c.id !== caseId);
      this.filteredCases = this.filteredCases.filter(c => c.id !== caseId);
      this.updateStats();
      this.updatePagination();
      this.extractBlockOptions();
    }
  }

  getStatusColor(status: string): string {
    const statusOption = this.statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'bg-gray-100 text-gray-800';
  }

  getStatusLabel(status: string): string {
    const statusOption = this.statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.label : status;
  }

  getPriorityColor(priority: string): string {
    const priorityOption = this.priorityOptions.find(p => p.value === priority);
    return priorityOption ? priorityOption.color : 'bg-gray-100 text-gray-800';
  }

  getPriorityLabel(priority: string): string {
    const priorityOption = this.priorityOptions.find(p => p.value === priority);
    return priorityOption ? priorityOption.label : priority;
  }

  formatDate(date: Date | undefined): string {
    if (!date) return 'N/A';
    return this.datePipe.transform(date, 'dd-MMM-yy') || '';
  }

  openModal(): void {
    const modal = this.caseModal?.nativeElement;
    if (modal) {
      modal.classList.remove('hidden');
    }
  }

  closeModal(): void {
    const modal = this.caseModal?.nativeElement;
    if (modal) {
      modal.classList.add('hidden');
    }
    this.selectedCase = null;
  }
}