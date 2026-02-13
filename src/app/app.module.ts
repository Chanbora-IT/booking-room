import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { MenubarModule } from 'primeng/menubar';
import { MenuModule } from 'primeng/menu';
import {ToolbarModule} from 'primeng/toolbar';
import {CardModule} from 'primeng/card';
import {BadgeModule} from 'primeng/badge'

// Components
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { BookingDashboardComponent } from './components/booking-dashboard/booking-dashboard.component';
import { BookingFormComponent } from './components/booking-form/booking-form.component';
import { ComponentsComponent } from './components/components.component';

// Services
import { BookingService } from './services/booking.service';
import { CommonModule } from '@angular/common';
import { ComponentsModule } from './components/components.module';
import { ReportComponent } from './components/report/report.component';


@NgModule({
  declarations: [
    AppComponent,
    ComponentsComponent,
    NavbarComponent,
    SidebarComponent,
    StatsCardComponent,
    BookingDashboardComponent,
    BookingFormComponent,

  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule,
    CommonModule,
    ComponentsModule,

    // PrimeNG Modules
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    CalendarModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    MenubarModule,
    MenuModule,
    ToolbarModule,
    CardModule,
    BadgeModule
  ],
  providers: [
    BookingService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }