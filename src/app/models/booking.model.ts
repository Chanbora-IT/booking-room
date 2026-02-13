export interface Booking {
  id: number;
  title: string;
  organizer: string;
  room: string;
  date: Date;
  start_time: string;
  end_time: string;
  status?: 'Scheduled' | 'Ongoing' | 'Completed' | 'Cancelled';
  created_date: Date;
  updated_date: Date;

}

export interface Room {
  label: string;
  value: string;
}

export interface StatusOption {
  label: string;
  value: 'Scheduled' | 'Ongoing' | 'Completed' | 'Cancelled';
  color: string;
  bgColor: string;
}

export interface Statistics {
  total: number;
  scheduled: number;
  ongoing: number;
  completed: number;
  cancelled: number;
  todayBookings: number;
  upcomingWeek: number;
}