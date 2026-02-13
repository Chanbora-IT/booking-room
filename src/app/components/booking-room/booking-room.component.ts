
import { Component, OnInit } from '@angular/core';
import { Booking, BookingFilter } from '../../models/booking-room.model';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-booking',
  templateUrl: './booking-room.component.html',
  styleUrls: ['./booking-room.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class BookingRoomComponent implements OnInit {
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  selectedBookings: Booking[] = [];
  
  displayDialog: boolean = false;
  displayDetailDialog: boolean = false;
  isEditMode: boolean = false;
  
  booking: Booking = this.getEmptyBooking();
  selectedBooking: Booking | null = null;
  
  // Filter options
  statusOptions = [
    { label: 'All Status', value: null },
    { label: 'Scheduled', value: 'Scheduled' },
    { label: 'Ongoing', value: 'Ongoing' },
    { label: 'Completed', value: 'Completed' },
    { label: 'Cancelled', value: 'Cancelled' }
  ];
  
  roomOptions = [
    { label: 'All Rooms', value: null },
    { label: 'Conference Room A', value: 'Conference Room A' },
    { label: 'Conference Room B', value: 'Conference Room B' },
    { label: 'Meeting Room 1', value: 'Meeting Room 1' },
    { label: 'Meeting Room 2', value: 'Meeting Room 2' },
    { label: 'Board Room', value: 'Board Room' }
  ];
  
  filter: BookingFilter = {};
  searchValue: string = '';
  
  // Table configuration
  loading: boolean = false;
  first: number = 0;
  rows: number = 10;
  
  constructor(
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}
  
  ngOnInit(): void {
    this.loadBookings();
  }
  
  loadBookings(): void {
    this.loading = true;
    
    // Mock data - Replace with actual API call
    setTimeout(() => {
      this.bookings = this.getMockBookings();
      this.filteredBookings = [...this.bookings];
      this.loading = false;
    }, 500);
  }
  
  getMockBookings(): Booking[] {
    return [
      {
        id: 1,
        title: 'Team Standup Meeting',
        organizer: 'John Doe',
        room: 'Conference Room A',
        date: new Date('2024-02-15'),
        start_time: '09:00',
        end_time: '10:00',
        status: 'Scheduled',
        attendees: 8,
        description: 'Daily standup meeting with development team',
        created_date: new Date('2024-02-10'),
        updated_date: new Date('2024-02-10')
      },
      {
        id: 2,
        title: 'Product Review',
        organizer: 'Jane Smith',
        room: 'Conference Room B',
        date: new Date('2024-02-15'),
        start_time: '14:00',
        end_time: '15:30',
        status: 'Ongoing',
        attendees: 12,
        description: 'Quarterly product review meeting',
        created_date: new Date('2024-02-08'),
        updated_date: new Date('2024-02-12')
      },
      {
        id: 3,
        title: 'Client Presentation',
        organizer: 'Mike Johnson',
        room: 'Board Room',
        date: new Date('2024-02-14'),
        start_time: '11:00',
        end_time: '12:00',
        status: 'Completed',
        attendees: 6,
        description: 'Q4 results presentation to key clients',
        created_date: new Date('2024-02-05'),
        updated_date: new Date('2024-02-14')
      },
      {
        id: 4,
        title: 'Budget Planning',
        organizer: 'Sarah Williams',
        room: 'Meeting Room 1',
        date: new Date('2024-02-16'),
        start_time: '10:00',
        end_time: '11:30',
        status: 'Scheduled',
        attendees: 5,
        description: 'Annual budget planning session',
        created_date: new Date('2024-02-11'),
        updated_date: new Date('2024-02-11')
      },
      {
        id: 5,
        title: 'Training Session',
        organizer: 'Robert Brown',
        room: 'Meeting Room 2',
        date: new Date('2024-02-13'),
        start_time: '13:00',
        end_time: '16:00',
        status: 'Cancelled',
        attendees: 15,
        description: 'New software training for staff',
        created_date: new Date('2024-02-01'),
        updated_date: new Date('2024-02-13')
      }
    ];
  }
  
  getEmptyBooking(): Booking {
    return {
      id: 0,
      title: '',
      organizer: '',
      room: '',
      date: new Date(),
      start_time: '',
      end_time: '',
      status: 'Scheduled',
      attendees: 0,
      description: '',
      created_date: new Date(),
      updated_date: new Date()
    };
  }
  
  // Dialog methods
  openNew(): void {
    this.booking = this.getEmptyBooking();
    this.isEditMode = false;
    this.displayDialog = true;
  }
  
  editBooking(booking: Booking): void {
    this.booking = { ...booking };
    this.isEditMode = true;
    this.displayDialog = true;
  }
  
  viewBooking(booking: Booking): void {
    this.selectedBooking = booking;
    this.displayDetailDialog = true;
  }
  
  hideDialog(): void {
    this.displayDialog = false;
    this.booking = this.getEmptyBooking();
  }
  
  hideDetailDialog(): void {
    this.displayDetailDialog = false;
    this.selectedBooking = null;
  }
  
  saveBooking(): void {
    if (this.isEditMode) {
      const index = this.bookings.findIndex(b => b.id === this.booking.id);
      if (index !== -1) {
        this.booking.updated_date = new Date();
        this.bookings[index] = this.booking;
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Booking updated successfully'
        });
      }
    } else {
      this.booking.id = Math.max(...this.bookings.map(b => b.id)) + 1;
      this.booking.created_date = new Date();
      this.booking.updated_date = new Date();
      this.bookings.push(this.booking);
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Booking created successfully'
      });
    }
    
    this.applyFilters();
    this.hideDialog();
  }
  
  deleteBooking(booking: Booking): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete booking "${booking.title}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.bookings = this.bookings.filter(b => b.id !== booking.id);
        this.applyFilters();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Booking deleted successfully'
        });
      }
    });
  }
  
  deleteSelectedBookings(): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete ${this.selectedBookings.length} selected bookings?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.bookings = this.bookings.filter(
          b => !this.selectedBookings.includes(b)
        );
        this.selectedBookings = [];
        this.applyFilters();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Selected bookings deleted successfully'
        });
      }
    });
  }
  
  // Filter methods
  applyFilters(): void {
    this.filteredBookings = this.bookings.filter(booking => {
      let matches = true;
      
      // Status filter
      if (this.filter.status) {
        matches = matches && booking.status === this.filter.status;
      }
      
      // Room filter
      if (this.filter.room) {
        matches = matches && booking.room === this.filter.room;
      }
      
      // Date range filter
      if (this.filter.dateRange && this.filter.dateRange.length === 2) {
        const bookingDate = new Date(booking.date);
        const startDate = this.filter.dateRange[0];
        const endDate = this.filter.dateRange[1];
        matches = matches && bookingDate >= startDate && bookingDate <= endDate;
      }
      
      // Search filter
      if (this.searchValue) {
        const search = this.searchValue.toLowerCase();
        matches = matches && (
          booking.title.toLowerCase().includes(search) ||
          booking.organizer.toLowerCase().includes(search) ||
          booking.room.toLowerCase().includes(search)
        );
      }
      
      return matches;
    });
  }
  
  clearFilters(): void {
    this.filter = {};
    this.searchValue = '';
    this.filteredBookings = [...this.bookings];
  }
  
  // Utility methods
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
        return 'secondary';
    }
  }
  
  exportExcel(): void {
    import('xlsx').then(xlsx => {
      const worksheet = xlsx.utils.json_to_sheet(this.filteredBookings);
      const workbook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
      const excelBuffer: any = xlsx.write(workbook, {
        bookType: 'xlsx',
        type: 'array'
      });
      this.saveAsExcelFile(excelBuffer, 'bookings');
    });
  }
  
  saveAsExcelFile(buffer: any, fileName: string): void {
    import('file-saver').then(FileSaver => {
      let EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
      let EXCEL_EXTENSION = '.xlsx';
      const data: Blob = new Blob([buffer], { type: EXCEL_TYPE });
      FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
    });
  }
}
