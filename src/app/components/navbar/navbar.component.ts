import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {
  menuItems: MenuItem[] = [];
  
  userMenuItems: MenuItem[] = [
    {
      label: 'Profile',
      icon: 'pi pi-user',
      command: () => {
        // Handle profile click
      }
    },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      command: () => {
        // Handle settings click
      }
    },
    {
      separator: true
    },
    {
      label: 'Logout',
      icon: 'pi pi-sign-out',
      command: () => {
        // Handle logout
      }
    }
  ];

  onToggleSidebar() {
    // Your sidebar toggle logic
  }
}