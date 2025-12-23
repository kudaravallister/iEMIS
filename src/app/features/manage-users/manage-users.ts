import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User, USER_ROLES } from '../../core/models/manage-users.model';

@Component({
  selector: 'app-manage-users',
  templateUrl: './manage-users.html',
  styleUrls: ['./manage-users.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class ManageUsers  implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  
  // Form model
  formModel: User = {
    id: 0,
    loginId: '',
    userRole: 'Operator',
    name: '',
    email: '',
    isLocked: false,
    readOnly: false,
    status: 'Active'
  };
  
  editingUserId: number | null = null;
  showAddForm = false;
  searchTerm = '';
  
  userRoles = USER_ROLES;
  
  ngOnInit(): void {
    // Mock data
    this.users = [
      { id: 1, loginId: 'admin01', userRole: 'Admin', name: 'John Doe', email: 'john@example.com', isLocked: false, readOnly: false, status: 'Active' },
      { id: 2, loginId: 'manager01', userRole: 'Manager', name: 'Jane Smith', email: 'jane@example.com', isLocked: false, readOnly: false, status: 'Active' },
      { id: 3, loginId: 'operator01', userRole: 'Operator', name: 'Bob Johnson', email: 'bob@example.com', isLocked: true, readOnly: true, status: 'Inactive' },
      { id: 4, loginId: 'viewer01', userRole: 'Viewer', name: 'Alice Brown', email: 'alice@example.com', isLocked: false, readOnly: true, status: 'Active' },
      { id: 5, loginId: 'operator02', userRole: 'Operator', name: 'Charlie Wilson', email: 'charlie@example.com', isLocked: false, readOnly: false, status: 'Pending' },
    ];
    
    this.filteredUsers = [...this.users];
  }
  
  // Filter users based on search term
  filterUsers(): void {
    if (!this.searchTerm.trim()) {
      this.filteredUsers = [...this.users];
      return;
    }
    
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(user =>
      user.loginId.toLowerCase().includes(term) ||
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.userRole.toLowerCase().includes(term)
    );
  }
  
  // Start adding new user
  startAddUser(): void {
    this.resetForm();
    this.showAddForm = true;
  }
  
  // Save user (add or update)
  saveUser(): void {
    if (this.editingUserId) {
      // Update existing user
      const index = this.users.findIndex(u => u.id === this.editingUserId);
      if (index !== -1) {
        this.users[index] = { ...this.formModel };
      }
    } else {
      // Add new user
      const newId = this.users.length > 0 ? Math.max(...this.users.map(u => u.id)) + 1 : 1;
      this.users.push({
        ...this.formModel,
        id: newId
      });
    }
    
    this.resetForm();
    this.filterUsers();
  }
  
  // Edit user
  editUser(user: User): void {
    this.formModel = { ...user };
    this.editingUserId = user.id;
    this.showAddForm = true;
  }
  
  // Delete user
  deleteUser(userId: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.users = this.users.filter(user => user.id !== userId);
      this.filteredUsers = this.filteredUsers.filter(user => user.id !== userId);
    }
  }
  
  // Reset password
  resetPassword(user: User): void {
    if (confirm(`Reset password for ${user.name}? A temporary password will be sent to ${user.email}`)) {
      // Add your password reset logic here
      alert(`Password reset email sent to ${user.email}`);
    }
  }
  
  // Cancel add/edit
  cancel(): void {
    this.resetForm();
  }
  
  // Reset form
  private resetForm(): void {
    this.formModel = {
      id: 0,
      loginId: '',
      userRole: 'Operator',
      name: '',
      email: '',
      isLocked: false,
      readOnly: false,
      status: 'Active'
    };
    this.editingUserId = null;
    this.showAddForm = false;
  }
  
  // Toggle user lock status
  toggleLock(user: User): void {
    user.isLocked = !user.isLocked;
  }
  
  // Toggle read-only status
  toggleReadOnly(user: User): void {
    user.readOnly = !user.readOnly;
  }
  
  // Get status badge class
  getStatusClass(status: string): string {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-red-100 text-red-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
  
  // Check if we're in edit mode
  get isEditMode(): boolean {
    return this.editingUserId !== null;
  }
}