import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingDashboardComponent } from './components/booking-dashboard/booking-dashboard.component';
import { BookingRoomComponent } from './components/booking-room/booking-room.component';
import { AppComponent } from './app.component';
import { StatisticComponent } from './components/statistic/statistic.component';
import { ReportComponent } from './components/report/report.component';
import { SettingComponent } from './components/setting/setting.component';

const routes: Routes = [
  { path: '', component: BookingDashboardComponent },
  { path: 'dashboard', component: BookingDashboardComponent },
  { path: 'room', component: BookingRoomComponent },
  { path: 'statistic', component: StatisticComponent },
  { path: 'reports', component: ReportComponent },
  { path: 'setting',component:SettingComponent}

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
