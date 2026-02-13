import { Component, OnInit,  } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  isCollapsed = false;
  menuItems: MenuItem[] = [];

  constructor(private router: Router) {}

  ngOnInit() {
    this.initializeMenu();
    this.updateActiveMenuItem();
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateActiveMenuItem();
      });
  }

  private initializeMenu() {
    this.menuItems = [
      {
        label: 'Dashboard',
        icon: ' pi pi-th-large',
        routerLink: ['/dashboard'],
        command: () => this.onMenuClick({ label: 'Dashboard' })
      },
      {
        label: 'Rooms',
        icon: 'pi pi-home',
        badge: '5',
        routerLink: ['/room'],
        command: () => this.onMenuClick({ label: 'Room' })
      },
      {
        label: 'Bookings',
        icon: 'pi pi-calendar',
        routerLink: ['/booking'],
        command: () => this.onMenuClick({ label: 'booking' })
      },
      {
        label: 'Statistic',
        icon: 'pi pi-chart-bar',
        badge: '12',
        routerLink: ['/statistic'],
        command: () => this.onMenuClick({ label: 'statistic' })
      },
      {
        label: 'Reports',
        icon: 'pi pi-file',
        routerLink: ['/reports'],
        command: () => this.onMenuClick({ label: 'Reports' })
      },
      {
        label: 'Settings',
        icon: 'pi pi-cog',
        routerLink: ['/setting'],
        command: () => this.onMenuClick({ label: 'Settings' })
      }
    ];
  }

  onMenuClick(item: any) {
    
    
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }


  private updateActiveMenuItem() {
    const currentUrl = this.router.url;
    
    this.menuItems.forEach(item => {
      if (item.routerLink) {
        const route = Array.isArray(item.routerLink) ? item.routerLink[0] : item.routerLink;
        item.styleClass = currentUrl.startsWith(route) ? 'active' : '';
      }
    });
  }
}