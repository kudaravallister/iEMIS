import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Grave, GraveRegistrationForm, RELATIONSHIPS } from '../../core/models/grave.model';

@Component({
  selector: 'app-manage-graves',
  templateUrl: './manage-graves.html',
  styleUrls: ['./manage-graves.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class ManageGraves implements OnInit {
  graves: Grave[] = [];
  filteredGraves: Grave[] = [];

  // Use GraveRegistrationForm for the form model (simpler)
  formModel: GraveRegistrationForm = {
    block: '',
    plot: '',
    doe: this.formatDate(new Date()),
    nameOfDeceased: '',
    nameOfNok: '',
    relationship: 'Brother',
    contact: ''
  };

  editingGraveId: number | null = null;
  showAddForm = false;
  searchTerm = '';

  relationships = RELATIONSHIPS;

  // Date picker
  selectedDate: string = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

  ngOnInit(): void {
    // Mock data from the image
    this.graves = [
      {
        id: 1,
        block: '14E',
        plot: '1234',
        doe: '07-Nov-25',
        nameOfDeceased: 'Tan Ah Kow',
        nameOfNok: 'Tan Ah Lim',
        relationship: 'Brother',
        contact: '82332321',
        graveNumber: 'G001',
        section: 'A',
        plotNumber: '1234',
        deceasedName: 'Tan Ah Kow',
        dateOfDeath: new Date('2025-11-07'),
        dateOfBurial: new Date('2025-11-08'),
        age: 70,
        gender: 'male',
        causeOfDeath: 'Natural',
        nextOfKin: 'Tan Ah Lim',
        contactNumber: '82332321',
        address: '123 Street, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 2,
        block: '12B',
        plot: '2345',
        doe: '18-Oct-25',
        nameOfDeceased: 'Lim Mei Ling',
        nameOfNok: 'Lim Wei Sheng',
        relationship: 'Son',
        contact: '81234567',
        graveNumber: 'G002',
        section: 'B',
        plotNumber: '2345',
        deceasedName: 'Lim Mei Ling',
        dateOfDeath: new Date('2025-10-18'),
        dateOfBurial: new Date('2025-10-20'),
        age: 83,
        gender: 'female',
        causeOfDeath: 'Pneumonia',
        nextOfKin: 'Lim Wei Sheng',
        contactNumber: '81234567',
        address: '45 Orchard Rd, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 3,
        block: '10C',
        plot: '3456',
        doe: '09-Jul-25',
        nameOfDeceased: 'Ong Choon Kee',
        nameOfNok: 'Ong Ping Yee',
        relationship: 'Daughter',
        contact: '87651234',
        graveNumber: 'G003',
        section: 'C',
        plotNumber: '3456',
        deceasedName: 'Ong Choon Kee',
        dateOfDeath: new Date('2025-07-09'),
        dateOfBurial: new Date('2025-07-11'),
        age: 68,
        gender: 'male',
        causeOfDeath: 'Heart Attack',
        nextOfKin: 'Ong Ping Yee',
        contactNumber: '87651234',
        address: '56 Bukit Timah, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 4,
        block: '08A',
        plot: '7890',
        doe: '12-Jan-25',
        nameOfDeceased: 'Siti Aminah',
        nameOfNok: 'Rahim Bin Sulaiman',
        relationship: 'Husband',
        contact: '89223344',
        graveNumber: 'G004',
        section: 'A',
        plotNumber: '7890',
        deceasedName: 'Siti Aminah',
        dateOfDeath: new Date('2025-01-12'),
        dateOfBurial: new Date('2025-01-13'),
        age: 62,
        gender: 'female',
        causeOfDeath: 'Stroke',
        nextOfKin: 'Rahim Bin Sulaiman',
        contactNumber: '89223344',
        address: '77 Bedok, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 5,
        block: '15D',
        plot: '5678',
        doe: '20-Aug-25',
        nameOfDeceased: 'John Lee',
        nameOfNok: 'Sarah Lee',
        relationship: 'Wife',
        contact: '87903412',
        graveNumber: 'G005',
        section: 'D',
        plotNumber: '5678',
        deceasedName: 'John Lee',
        dateOfDeath: new Date('2025-08-20'),
        dateOfBurial: new Date('2025-08-22'),
        age: 75,
        gender: 'male',
        causeOfDeath: 'Cancer',
        nextOfKin: 'Sarah Lee',
        contactNumber: '87903412',
        address: '89 Clementi Ave, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 6,
        block: '11C',
        plot: '9123',
        doe: '03-Mar-25',
        nameOfDeceased: 'Chong Wai Mun',
        nameOfNok: 'Chong Li Yan',
        relationship: 'Daughter',
        contact: '89881234',
        graveNumber: 'G006',
        section: 'C',
        plotNumber: '9123',
        deceasedName: 'Chong Wai Mun',
        dateOfDeath: new Date('2025-03-03'),
        dateOfBurial: new Date('2025-03-05'),
        age: 80,
        gender: 'male',
        causeOfDeath: 'Old Age',
        nextOfKin: 'Chong Li Yan',
        contactNumber: '89881234',
        address: '101 Jurong West, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 7,
        block: '09F',
        plot: '6543',
        doe: '14-May-25',
        nameOfDeceased: 'Rajesh Kumar',
        nameOfNok: 'Priya Rajesh',
        relationship: 'Wife',
        contact: '91009982',
        graveNumber: 'G007',
        section: 'F',
        plotNumber: '6543',
        deceasedName: 'Rajesh Kumar',
        dateOfDeath: new Date('2025-05-14'),
        dateOfBurial: new Date('2025-05-16'),
        age: 55,
        gender: 'male',
        causeOfDeath: 'Accident',
        nextOfKin: 'Priya Rajesh',
        contactNumber: '91009982',
        address: '22 Little India, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 8,
        block: '16E',
        plot: '8421',
        doe: '10-Sep-25',
        nameOfDeceased: 'Mary Tan',
        nameOfNok: 'Joseph Tan',
        relationship: 'Son',
        contact: '81236745',
        graveNumber: 'G008',
        section: 'E',
        plotNumber: '8421',
        deceasedName: 'Mary Tan',
        dateOfDeath: new Date('2025-09-10'),
        dateOfBurial: new Date('2025-09-12'),
        age: 78,
        gender: 'female',
        causeOfDeath: 'Natural',
        nextOfKin: 'Joseph Tan',
        contactNumber: '81236745',
        address: '5 Tampines, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 9,
        block: '13A',
        plot: '2589',
        doe: '25-Feb-25',
        nameOfDeceased: 'Ali Bin Mansor',
        nameOfNok: 'Nur Aisyah',
        relationship: 'Daughter',
        contact: '85437890',
        graveNumber: 'G009',
        section: 'A',
        plotNumber: '2589',
        deceasedName: 'Ali Bin Mansor',
        dateOfDeath: new Date('2025-02-25'),
        dateOfBurial: new Date('2025-02-26'),
        age: 60,
        gender: 'male',
        causeOfDeath: 'Cardiac Arrest',
        nextOfKin: 'Nur Aisyah',
        contactNumber: '85437890',
        address: '88 Punggol, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      },
      {
        id: 10,
        block: '17B',
        plot: '9999',
        doe: '05-Dec-25',
        nameOfDeceased: 'Lee Soo Min',
        nameOfNok: 'Lee Cheng Hao',
        relationship: 'Son',
        contact: '92234561',
        graveNumber: 'G010',
        section: 'B',
        plotNumber: '9999',
        deceasedName: 'Lee Soo Min',
        dateOfDeath: new Date('2025-12-05'),
        dateOfBurial: new Date('2025-12-06'),
        age: 67,
        gender: 'female',
        causeOfDeath: 'Diabetes Complications',
        nextOfKin: 'Lee Cheng Hao',
        contactNumber: '92234561',
        address: '33 Ang Mo Kio, Singapore',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1,
        lastModified: new Date()
      }
    ];


    this.filteredGraves = [...this.graves];
  }

  // Format date to dd-MMM-yy format
  formatDate(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear().toString().slice(-2);
    return `${day}-${month}-${year}`;
  }

  // Parse date from dd-MMM-yy format
  parseDate(dateStr: string): Date {
    const [day, month, year] = dateStr.split('-');
    const monthNames: { [key: string]: number } = {
      'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
      'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };
    const monthIndex = monthNames[month];
    const fullYear = 2000 + parseInt(year);
    return new Date(fullYear, monthIndex, parseInt(day));
  }

  // Filter graves based on search term
  filterGraves(): void {
    if (!this.searchTerm.trim()) {
      this.filteredGraves = [...this.graves];
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredGraves = this.graves.filter(grave =>
      grave.block?.toLowerCase().includes(term) ||
      grave.plot?.toLowerCase().includes(term) ||
      grave.nameOfDeceased?.toLowerCase().includes(term) ||
      grave.nameOfNok?.toLowerCase().includes(term) ||
      grave.relationship?.toLowerCase().includes(term) ||
      grave.contact?.includes(term)
    );
  }

  // Start adding new grave
  startAddGrave(): void {
    this.resetForm();
    this.selectedDate = new Date().toISOString().split('T')[0];
    this.formModel.doe = this.formatDate(new Date());
    this.showAddForm = true;
  }

  // Save grave (add or update)
  saveGrave(): void {
    // Update the form model with the selected date
    if (this.selectedDate) {
      const date = new Date(this.selectedDate);
      this.formModel.doe = this.formatDate(date);
    }

    if (this.editingGraveId) {
      // Update existing grave
      const index = this.graves.findIndex(g => g.id === this.editingGraveId);
      if (index !== -1) {
        // Create a complete Grave object from form data
        const updatedGrave: Grave = {
          ...this.graves[index],
          ...this.formModel,
          deceasedName: this.formModel.nameOfDeceased,
          nextOfKin: this.formModel.nameOfNok,
          contactNumber: this.formModel.contact,
          dateOfDeath: this.selectedDate ? new Date(this.selectedDate) : new Date(),
          lastModified: new Date()
        };
        this.graves[index] = updatedGrave;
      }
    } else {
      // Add new grave
      const newId = this.graves.length > 0 ? Math.max(...this.graves.map(g => g.id)) + 1 : 1;
      const newGrave: Grave = {
        id: newId,
        graveNumber: `G${newId.toString().padStart(3, '0')}`,
        section: this.formModel.block,
        plotNumber: this.formModel.plot,
        deceasedName: this.formModel.nameOfDeceased,
        dateOfDeath: this.selectedDate ? new Date(this.selectedDate) : new Date(),
        dateOfBurial: new Date(),
        age: 0,
        gender: 'other',
        causeOfDeath: '',
        nextOfKin: this.formModel.nameOfNok,
        contactNumber: this.formModel.contact,
        address: '',
        status: 'occupied',
        createdAt: new Date(),
        createdBy: 1, // Default user ID
        lastModified: new Date(),
        ...this.formModel
      };

      this.graves.push(newGrave);
    }

    this.resetForm();
    this.filterGraves();
    this.showAddForm = false;
  }

  // Edit grave
  editGrave(grave: Grave): void {
    this.formModel = {
      block: grave.block,
      plot: grave.plot,
      doe: grave.doe,
      nameOfDeceased: grave.nameOfDeceased,
      nameOfNok: grave.nameOfNok,
      relationship: grave.relationship,
      contact: grave.contact
    };

    // Set the date picker value
    if (grave.doe) {
      const date = this.parseDate(grave.doe);
      this.selectedDate = date.toISOString().split('T')[0];
    }

    this.editingGraveId = grave.id;
    this.showAddForm = true;
  }

  // Delete grave
  deleteGrave(graveId: number): void {
    if (confirm('Are you sure you want to delete this grave record?')) {
      this.graves = this.graves.filter(grave => grave.id !== graveId);
      this.filteredGraves = this.filteredGraves.filter(grave => grave.id !== graveId);
    }
  }

  // Cancel add/edit
  cancel(): void {
    this.resetForm();
    this.showAddForm = false;
  }

  // Reset form
  private resetForm(): void {
    this.formModel = {
      block: '',
      plot: '',
      doe: this.formatDate(new Date()),
      nameOfDeceased: '',
      nameOfNok: '',
      relationship: 'Brother',
      contact: ''
    };
    this.selectedDate = new Date().toISOString().split('T')[0];
    this.editingGraveId = null;
  }

  // Handle date change
  onDateChange(event: any): void {
    this.selectedDate = event.target.value;
  }

  // Get today's date in YYYY-MM-DD format for date input
  get todayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Check if we're in edit mode
  get isEditMode(): boolean {
    return this.editingGraveId !== null;
  }
}