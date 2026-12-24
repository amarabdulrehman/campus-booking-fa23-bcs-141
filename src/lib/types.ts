export type Role = "student" | "staff";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

/** Variant 1, resource A: an event with a limited number of seats. */
export type Resource = {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  startsAt: string;
  capacity: number;
  seatsAvailable: number;
};

/** Variant 1, resource B: a student's reservation for an event. */
export type Booking = {
  id: string;
  resourceId: string;
  resourceTitle: string;
  category: string;
  venue: string;
  startsAt: string;
  studentId: string;
  studentName: string;
  seats: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
};

export type Page<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type ErrorBody = {
  error: { status: number; code: string; message: string };
};
