import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Booking, Room, StatusOption, Statistics } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-booking-dashboard',
  templateUrl: './booking-dashboard.component.html',
  styleUrls: ['./booking-dashboard.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class BookingDashboardComponent implements OnInit, OnDestroy {
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  todayBookings: Booking[] = [];
  upcomingBookings: Booking[] = [];
  displayDialog = false;
  selectedBooking: Booking | null = null;
  globalFilterValue = '';
  
  rooms: Room[] = [
    { label: 'All Rooms', value: '' },
    { label: 'Conference Room A', value: 'Conference Room A' },
    { label: 'Conference Room B', value: 'Conference Room B' },
    { label: 'Meeting Room 1', value: 'Meeting Room 1' },
    { label: 'Meeting Room 2', value: 'Meeting Room 2' },
    { label: 'Board Room', value: 'Board Room' },
    { label: 'Training Room', value: 'Training Room' }
  ];

  statuses: StatusOption[] = [
    { label: 'All Statuses', value: 'Scheduled' as any, color: '', bgColor: '' },
    { label: 'Scheduled', value: 'Scheduled', color: 'info', bgColor: 'bg-info' },
    { label: 'Ongoing', value: 'Ongoing', color: 'warning', bgColor: 'bg-warning' },
    { label: 'Completed', value: 'Completed', color: 'success', bgColor: 'bg-success' },
    { label: 'Cancelled', value: 'Cancelled', color: 'danger', bgColor: 'bg-danger' }
  ];

  selectedRoom = '';
  selectedStatus: any = '';

  statistics: Statistics = {
    total: 0,
    scheduled: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
    todayBookings: 0,
    upcomingWeek: 0
  };

  private destroy$ = new Subject<void>();

  constructor(
    private bookingService: BookingService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadBookings();
    this.updateStatistics();
    this.loadTodayBookings();
    this.loadUpcomingBookings();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadBookings(): void {
    this.bookingService.getBookings$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(bookings => {
        this.bookings = bookings.map(booking => {
          const updatedStatus = this.bookingService.updateBookingStatus(booking);
          return {
            ...booking,
            status: updatedStatus
          } as Booking;
        });
        this.applyFilters();
        this.updateStatistics();
        this.loadTodayBookings();
        this.loadUpcomingBookings();
      });
  }

  loadTodayBookings(): void {
    this.todayBookings = this.bookingService.getTodayBookings();
  }

  loadUpcomingBookings(): void {
    this.upcomingBookings = this.bookingService.getUpcomingBookings(7);
  }

  applyFilters(): void {
    let filtered = [...this.bookings];

    if (this.globalFilterValue) {
      const searchLower = this.globalFilterValue.toLowerCase();
      filtered = filtered.filter(booking =>
        booking.title.toLowerCase().includes(searchLower) ||
        booking.organizer.toLowerCase().includes(searchLower) ||
        booking.room.toLowerCase().includes(searchLower)
      );
    }

    if (this.selectedRoom) {
      filtered = filtered.filter(booking => booking.room === this.selectedRoom);
    }

    if (this.selectedStatus) {
      filtered = filtered.filter(booking => booking.status === this.selectedStatus);
    }

    this.filteredBookings = filtered;
  }

  onGlobalFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.globalFilterValue = value;
    this.applyFilters();
  }

  onRoomFilter(event: any): void {
    this.selectedRoom = event.value;
    this.applyFilters();
  }

  onStatusFilter(event: any): void {
    this.selectedStatus = event.value;
    this.applyFilters();
  }

  openNewDialog(): void {
    this.selectedBooking = null;
    this.displayDialog = true;
    console.log('Opening new booking dialog...', this.displayDialog);
  }

  openEditDialog(booking: Booking): void {
    this.selectedBooking = { ...booking };
    this.displayDialog = true;
    console.log('Opening edit booking dialog...', this.displayDialog);
  }

  onDialogHide(): void {
    this.selectedBooking = null;
    console.log('Dialog hidden');
  }

  onBookingSaved(success: boolean): void {
    if (success) {
      this.displayDialog = false;
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: this.selectedBooking ? 'Booking updated successfully' : 'Booking created successfully',
        life: 3000
      });
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Booking conflict detected. Same room is already booked for overlapping time.',
        life: 5000
      });
    }
  }

  deleteBooking(booking: Booking): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete the booking "${booking.title}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'btn btn-danger',
      rejectButtonStyleClass: 'btn btn-secondary',
      accept: () => {
        const success = this.bookingService.deleteBooking(booking.id);
        if (success) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Booking deleted successfully',
            life: 3000
          });
        }
      }
    });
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

  isToday(date: Date): boolean {
    const today = new Date();
    const bookingDate = new Date(date);
    return today.toDateString() === bookingDate.toDateString();
  }

  updateStatistics(): void {
    this.statistics = this.bookingService.getStatistics();
  }
}