

import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Booking, Room, StatusOption } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-booking-form',
  templateUrl: './booking-form.component.html',
  styleUrls: ['./booking-form.component.scss']
})
export class BookingFormComponent implements OnChanges {
  @Input() visible = false;
  @Input() booking: Booking | null = null;
  @Input() rooms: Room[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onSave = new EventEmitter<boolean>();
  @Output() onHide = new EventEmitter<void>();

  bookingForm: FormGroup;
  submitted = false;
  minDate: Date;

  statuses: StatusOption[] = [
    { label: 'Scheduled', value: 'Scheduled', color: 'info', bgColor: 'bg-info' },
    { label: 'Ongoing', value: 'Ongoing', color: 'warning', bgColor: 'bg-warning' },
    { label: 'Completed', value: 'Completed', color: 'success', bgColor: 'bg-success' },
    { label: 'Cancelled', value: 'Cancelled', color: 'danger', bgColor: 'bg-danger' }
  ];

  constructor(
    private fb: FormBuilder,
    private bookingService: BookingService
  ) {
    this.minDate = new Date();
    this.bookingForm = this.createForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['booking'] && this.booking) {
      this.populateForm(this.booking);
    } else if (changes['visible'] && this.visible && !this.booking) {
      this.bookingForm.reset();
      this.submitted = false;
    }
  }

  createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      organizer: ['', [Validators.required, Validators.minLength(3)]],
      room: ['', Validators.required],
      date: [null, Validators.required],
      start_time: ['', Validators.required],
      end_time: ['', Validators.required],
      status: ['Scheduled', Validators.required]
    }, {
      validators: [this.timeValidator, this.dateValidator]
    });
  }

  populateForm(booking: Booking): void {
    this.bookingForm.patchValue({
      title: booking.title,
      organizer: booking.organizer,
      room: booking.room,
      date: new Date(booking.date),
      start_time: this.parseTimeString(booking.start_time),
      end_time: this.parseTimeString(booking.end_time),
      status: booking.status
    });
  }

  parseTimeString(timeStr: string): Date {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0);
    return date;
  }

  formatTime(date: Date): string {
    if (!date) return '';
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  // Custom Validators
  timeValidator(formGroup: FormGroup) {
    const startTime = formGroup.get('start_time')?.value;
    const endTime = formGroup.get('end_time')?.value;

    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);

      if (end <= start) {
        return { timeInvalid: true };
      }
    }
    return null;
  }

  dateValidator(formGroup: FormGroup) {
    const date = formGroup.get('date')?.value;

    if (date) {
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        return { pastDate: true };
      }
    }
    return null;
  }

  get f() {
    return this.bookingForm.controls;
  }

  hideDialog(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.onHide.emit();
    this.submitted = false;
    this.bookingForm.reset();
  }

  saveBooking(): void {
    this.submitted = true;

    if (this.bookingForm.invalid) {
      return;
    }

    const formValue = this.bookingForm.value;
    const bookingData = {
      title: formValue.title,
      organizer: formValue.organizer,
      room: formValue.room,
      date: formValue.date,
      start_time: this.formatTime(formValue.start_time),
      end_time: this.formatTime(formValue.end_time),
      status: formValue.status
    };

    let success = false;

    if (this.booking) {
      // Update existing booking
      success = this.bookingService.updateBooking(this.booking.id, bookingData);
    } else {
      // Create new booking
      success = this.bookingService.addBooking(bookingData);
    }

    this.onSave.emit(success);

    if (success) {
      this.hideDialog();
    }
  }

  getErrorMessage(field: string): string {
    const control = this.bookingForm.get(field);

    if (!control || !control.errors || !this.submitted) {
      return '';
    }

    if (control.errors['required']) {
      return `${this.getFieldLabel(field)} is required`;
    }

    if (control.errors['minlength']) {
      return `${this.getFieldLabel(field)} must be at least ${control.errors['minlength'].requiredLength} characters`;
    }

    return '';
  }

  getFieldLabel(field: string): string {
    const labels: { [key: string]: string } = {
      title: 'Title',
      organizer: 'Organizer',
      room: 'Room',
      date: 'Date',
      start_time: 'Start Time',
      end_time: 'End Time',
      status: 'Status'
    };
    return labels[field] || field;
  }

  hasError(field: string): boolean {
    const control = this.bookingForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched || this.submitted));
  }

  get hasTimeError(): boolean {
    return this.submitted && this.bookingForm.errors?.['timeInvalid'];
  }

  get hasDateError(): boolean {
    return this.submitted && this.bookingForm.errors?.['pastDate'];
  }
}
