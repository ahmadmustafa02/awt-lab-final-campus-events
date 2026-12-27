export type Role = 'student' | 'staff';
export type Category = 'Tech' | 'Culture' | 'Sports' | 'Career' | 'Talks';
export type BookingStatus = 'reserved' | 'confirmed' | 'attended';

export type CampusEvent = {
  id: string;
  title: string;
  category: Category;
  description: string;
  venue: string;
  host: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  seatsLeft: number;
};

export type Booking = {
  id: string;
  resourceId: string;
  seats: number;
  status: BookingStatus;
  createdAt: string;
  user: { id: string; name: string };
  resource: Pick<CampusEvent, 'id' | 'title' | 'category' | 'venue' | 'startsAt'>;
};

export type Page<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};
