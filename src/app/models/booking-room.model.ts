export interface Booking {
  id: number;
  title: string;
  organizer: string;
  room: string;
  date: Date;
  start_time: string;
  end_time: string;
  status: 'Scheduled' | 'Ongoing' | 'Completed' | 'Cancelled';
  attendees?: number;
  description?: string;
  created_date: Date;
  updated_date: Date;
}

export interface BookingFilter {
  status?: string;
  room?: string;
  dateRange?: Date[];
  searchTerm?: string;
}