import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Booking, Statistics } from '../models/booking.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private readonly STORAGE_KEY = 'event_booking_data';
  private bookingsSubject = new BehaviorSubject<Booking[]>([]);
  public bookings$ = this.bookingsSubject.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  getBookings(): Booking[] {
    return this.bookingsSubject.value;
  }

  getBookings$(): Observable<Booking[]> {
    return this.bookings$;
  }

  addBooking(booking: Omit<Booking, 'id' | 'created_date' | 'updated_date'>): boolean {
    const bookings = this.getBookings();
    
    if (this.hasConflict(booking, null)) {
      return false;
    }

    const newBooking: Booking = {
      ...booking,
      id: this.generateId(),
      created_date: new Date(),
      updated_date: new Date()
    };

    bookings.push(newBooking);
    this.saveToStorage(bookings);
    return true;
  }

  updateBooking(id: number, booking: Partial<Booking>): boolean {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === id);

    if (index === -1) {
      return false;
    }

    const updatedBooking = { ...bookings[index], ...booking };

    if (this.hasConflict(updatedBooking, id)) {
      return false;
    }

    updatedBooking.updated_date = new Date();
    bookings[index] = updatedBooking;
    this.saveToStorage(bookings);
    return true;
  }

  deleteBooking(id: number): boolean {
    const bookings = this.getBookings();
    const filteredBookings = bookings.filter(b => b.id !== id);
    
    if (filteredBookings.length === bookings.length) {
      return false;
    }

    this.saveToStorage(filteredBookings);
    return true;
  }

  private hasConflict(booking: Partial<Booking>, excludeId: number | null): boolean {
    const bookings = this.getBookings();
    
    return bookings.some(b => {
      if (excludeId !== null && b.id === excludeId) {
        return false;
      }

      if (b.room !== booking.room) {
        return false;
      }

      const bookingDate = new Date(booking.date!);
      const existingDate = new Date(b.date);

      if (bookingDate.toDateString() !== existingDate.toDateString()) {
        return false;
      }

      return this.timeOverlaps(
        booking.start_time!,
        booking.end_time!,
        b.start_time,
        b.end_time
      );
    });
  }

  private timeOverlaps(start1: string, end1: string, start2: string, end2: string): boolean {
    const s1 = this.timeToMinutes(start1);
    const e1 = this.timeToMinutes(end1);
    const s2 = this.timeToMinutes(start2);
    const e2 = this.timeToMinutes(end2);

    return (s1 < e2 && e1 > s2);
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private saveToStorage(bookings: Booking[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(bookings));
    this.bookingsSubject.next(bookings);
  }

  private loadFromStorage(): void {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      try {
        const bookings: Booking[] = JSON.parse(data);
        bookings.forEach(b => {
          b.date = new Date(b.date);
          b.created_date = new Date(b.created_date);
          b.updated_date = new Date(b.updated_date);
        });
        this.bookingsSubject.next(bookings);
      } catch (error) {
        console.error('Error loading bookings from storage:', error);
        this.bookingsSubject.next([]);
      }
    }
  }

  private generateId(): number {
    const bookings = this.getBookings();
    return bookings.length > 0 
      ? Math.max(...bookings.map(b => b.id)) + 1 
      : 1;
  }

  updateBookingStatus(booking: Booking): 'Scheduled' | 'Ongoing' | 'Completed' | 'Cancelled' {
    if (booking.status === 'Cancelled') {
      return 'Cancelled';
    }

    const now = new Date();
    const bookingDate = new Date(booking.date);
    const [startHour, startMin] = booking.start_time.split(':').map(Number);
    const [endHour, endMin] = booking.end_time.split(':').map(Number);

    const startTime = new Date(bookingDate);
    startTime.setHours(startHour, startMin, 0);

    const endTime = new Date(bookingDate);
    endTime.setHours(endHour, endMin, 0);

    if (now < startTime) {
      return 'Scheduled';
    } else if (now >= startTime && now <= endTime) {
      return 'Ongoing';
    } else {
      return 'Completed';
    }
  }

  getStatistics(): Statistics {
    const bookings = this.getBookings();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const todayBookings = bookings.filter(b => {
      const bDate = new Date(b.date);
      bDate.setHours(0, 0, 0, 0);
      return bDate.getTime() === today.getTime();
    }).length;

    const upcomingWeek = bookings.filter(b => {
      const bDate = new Date(b.date);
      bDate.setHours(0, 0, 0, 0);
      return bDate >= today && bDate <= nextWeek;
    }).length;

    return {
      total: bookings.length,
      scheduled: bookings.filter(b => b.status === 'Scheduled').length,
      ongoing: bookings.filter(b => b.status === 'Ongoing').length,
      completed: bookings.filter(b => b.status === 'Completed').length,
      cancelled: bookings.filter(b => b.status === 'Cancelled').length,
      todayBookings,
      upcomingWeek
    };
  }

  getTodayBookings(): Booking[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return this.getBookings().filter(b => {
      const bDate = new Date(b.date);
      bDate.setHours(0, 0, 0, 0);
      return bDate.getTime() === today.getTime();
    });
  }

  getUpcomingBookings(days: number = 7): Booking[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const futureDate = new Date(today);
    futureDate.setDate(futureDate.getDate() + days);

    return this.getBookings().filter(b => {
      const bDate = new Date(b.date);
      bDate.setHours(0, 0, 0, 0);
      return bDate >= today && bDate <= futureDate;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }
}