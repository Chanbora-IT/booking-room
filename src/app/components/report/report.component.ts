import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Booking, Statistics } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';

interface ReportData {
  totalBookings: number;
  byStatus: {
    scheduled: number;
    ongoing: number;
    completed: number;
    cancelled: number;
  };
  byRoom: { room: string; count: number; percentage: number }[];
  recentBookings: Booking[];
  upcomingBookings: Booking[];
  todayBookings: Booking[];
  peakHours: { hour: string; count: number }[];
  topOrganizers: { name: string; count: number }[];
}

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
})
export class ReportComponent implements OnInit, OnChanges {
  @Input() bookings: Booking[] = [];
  @Input() statistics: Statistics = {
    total: 0,
    scheduled: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
    todayBookings: 0,
    upcomingWeek: 0
  };

  reportData: ReportData = {
    totalBookings: 0,
    byStatus: {
      scheduled: 0,
      ongoing: 0,
      completed: 0,
      cancelled: 0
    },
    byRoom: [],
    recentBookings: [],
    upcomingBookings: [],
    todayBookings: [],
    peakHours: [],
    topOrganizers: []
  };

  today = new Date();

  constructor(private bookingService: BookingService) {}

  ngOnInit(): void {
    // Load data from service when used as standalone component
    if (this.bookings.length === 0) {
      this.bookings = this.bookingService.getBookings();
      this.statistics = this.bookingService.getStatistics();
      this.generateReport();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bookings'] || changes['statistics']) {
      this.generateReport();
    }
  }

  generateReport(): void {
    this.reportData.totalBookings = this.bookings.length;
    
    // Status breakdown
    this.reportData.byStatus = {
      scheduled: this.statistics.scheduled,
      ongoing: this.statistics.ongoing,
      completed: this.statistics.completed,
      cancelled: this.statistics.cancelled
    };

    // Room usage
    this.calculateRoomUsage();

    // Recent bookings (last 5)
    this.reportData.recentBookings = [...this.bookings]
      .sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime())
      .slice(0, 5);

    // Upcoming bookings
    const now = new Date();
    this.reportData.upcomingBookings = this.bookings
      .filter(b => new Date(b.date) >= now && b.status === 'Scheduled')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);

    // Today's bookings
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    this.reportData.todayBookings = this.bookings.filter(b => {
      const bookingDate = new Date(b.date);
      bookingDate.setHours(0, 0, 0, 0);
      return bookingDate.getTime() === today.getTime();
    });

    // Peak hours analysis
    this.calculatePeakHours();

    // Top organizers
    this.calculateTopOrganizers();
  }

  calculateRoomUsage(): void {
    const roomCounts: { [key: string]: number } = {};
    
    this.bookings.forEach(booking => {
      if (roomCounts[booking.room]) {
        roomCounts[booking.room]++;
      } else {
        roomCounts[booking.room] = 1;
      }
    });

    const total = this.bookings.length || 1;
    
    this.reportData.byRoom = Object.entries(roomCounts)
      .map(([room, count]) => ({
        room,
        count,
        percentage: Math.round((count / total) * 100)
      }))
      .sort((a, b) => b.count - a.count);
  }

  calculatePeakHours(): void {
    const hourCounts: { [key: string]: number } = {};
    
    this.bookings.forEach(booking => {
      const hour = booking.start_time.split(':')[0];
      const hourLabel = `${hour}:00`;
      
      if (hourCounts[hourLabel]) {
        hourCounts[hourLabel]++;
      } else {
        hourCounts[hourLabel] = 1;
      }
    });

    this.reportData.peakHours = Object.entries(hourCounts)
      .map(([hour, count]) => ({ hour, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  calculateTopOrganizers(): void {
    const organizerCounts: { [key: string]: number } = {};
    
    this.bookings.forEach(booking => {
      if (organizerCounts[booking.organizer]) {
        organizerCounts[booking.organizer]++;
      } else {
        organizerCounts[booking.organizer] = 1;
      }
    });

    this.reportData.topOrganizers = Object.entries(organizerCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  getStatusSeverity(status: string): string {
    switch (status) {
      case 'Scheduled':
        return 'info';
      case 'Ongoing':
        return 'warning';
      case 'Completed':
        return 'success';
      case 'Cancelled':
        return 'danger';
      default:
        return 'info';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Scheduled':
        return 'badge bg-info';
      case 'Ongoing':
        return 'badge bg-warning text-dark';
      case 'Completed':
        return 'badge bg-success';
      case 'Cancelled':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  getProgressBarClass(percentage: number): string {
    if (percentage >= 75) return 'bg-success';
    if (percentage >= 50) return 'bg-info';
    if (percentage >= 25) return 'bg-warning';
    return 'bg-danger';
  }

  printReport(): void {
    window.print();
  }

  exportReport(): void {
    const reportContent = JSON.stringify(this.reportData, null, 2);
    const blob = new Blob([reportContent], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `booking-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}