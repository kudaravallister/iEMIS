
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-grave-registration',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './grave-registration.html',
  styleUrls: ['./grave-registration.scss']
})
export class GraveRegistration implements OnInit {
  formData = {
    personalInfo: {
      fullName: '',
      nric: '',
      address: '',
      contact: '',
      countryCode: '+65',
      relationship: ''
    },
    graveDetails: {
      block: '',
      plot: '',
      graveNumber: ''
    },
    postExhumation: {
      nicheInstallation: {
        enabled: true,
        name: 'Tan Ah Kow',
        details: 'A123',
        type: 'Colour Photo',
        location: 'A12563'
      },
      ashScattering: {
        enabled: true,
        type: 'Inland',
        location: '',
        noOfPax: 2,
        time: '10:00 AM'
      }
    },
    acknowledgment: {
      signature: '',
      confirmed: false
    }
  };

  isMobile = false;

  ngOnInit() {
    this.checkMobile();
    window.addEventListener('resize', () => this.checkMobile());
  }

  checkMobile() {
    this.isMobile = window.innerWidth < 768;
  }

  onNicheInstallationToggle(checked: boolean) {
    this.formData.postExhumation.nicheInstallation.enabled = checked;
  }

  onAshScatteringToggle(checked: boolean) {
    this.formData.postExhumation.ashScattering.enabled = checked;
  }

  clearSignature() {
    this.formData.acknowledgment.signature = '';
    // In a real app, you'd clear the canvas here
  }

  viewGraveLocation() {
    // This would open a modal with a map
    alert('Grave location viewer would open in a modal');
  }

  onSubmit() {
    if (!this.formData.acknowledgment.confirmed) {
      alert('Please acknowledge the accuracy of information provided');
      return;
    }

    // Validate required fields
    const requiredFields = [
      this.formData.personalInfo.fullName,
      this.formData.personalInfo.nric,
      this.formData.personalInfo.address,
      this.formData.personalInfo.contact,
      this.formData.personalInfo.relationship,
      this.formData.graveDetails.block,
      this.formData.graveDetails.plot,
      this.formData.graveDetails.graveNumber
    ];

    if (requiredFields.some(field => !field)) {
      alert('Please fill in all required fields');
      return;
    }

    // Submit form data
    console.log('Form submitted:', this.formData);
    alert('Registration submitted successfully!');
  }

  onCancel() {
    if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
      // Reset form
      this.formData = {
        personalInfo: {
          fullName: '',
          nric: '',
          address: '',
          contact: '',
          countryCode: '+65',
          relationship: ''
        },
        graveDetails: {
          block: '',
          plot: '',
          graveNumber: ''
        },
        postExhumation: {
          nicheInstallation: {
            enabled: true,
            name: 'Tan Ah Kow',
            details: 'A123',
            type: 'Colour Photo',
            location: 'A12563'
          },
          ashScattering: {
            enabled: true,
            type: 'Inland',
            location: '',
            noOfPax: 2,
            time: '10:00 AM'
          }
        },
        acknowledgment: {
          signature: '',
          confirmed: false
        }
      };
    }
  }
}
