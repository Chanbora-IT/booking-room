import { NgModule } from "@angular/core";
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms'; 
// PrimeNG Modules
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { BrowserModule } from "@angular/platform-browser";
import { BookingRoomComponent } from './booking-room/booking-room.component';
import { ToolbarModule } from "primeng/toolbar";
import { TagModule } from "primeng/tag";
import { ToastModule } from "primeng/toast";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { Route, Routes } from "@angular/router";
import { ReportComponent } from './report/report.component';
import { StatisticComponent } from './statistic/statistic.component';
import { SettingComponent } from './setting/setting.component';



@NgModule({
    declarations:[
    BookingRoomComponent,
    ReportComponent,
    StatisticComponent,
    SettingComponent
  ],
    imports: [
    BrowserAnimationsModule,
    BrowserModule,
    CommonModule,
    FormsModule,
    DropdownModule,
    ButtonModule,
    TableModule,
    CalendarModule,
    DialogModule,
    ToolbarModule,
    TagModule,
    ToastModule,
    ConfirmDialogModule
],
    exports:[
    ]
})
export class ComponentsModule {}