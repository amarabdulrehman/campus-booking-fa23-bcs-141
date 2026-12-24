import type { Booking, Resource } from "@/lib/types";

export const event: Resource = {
  id: "evt_207",
  title: "Final Year Project Expo",
  description: "Final year teams demo their projects.",
  category: "Showcase",
  venue: "Main Hall",
  startsAt: "2027-06-01T06:00:00.000Z",
  capacity: 60,
  seatsAvailable: 2,
};

export const booking: Booking = {
  id: "bkg_1",
  resourceId: "evt_205",
  resourceTitle: "Tech Talk: Real-Time Web",
  category: "Talk",
  venue: "Auditorium A",
  startsAt: "2027-03-04T05:00:00.000Z",
  studentId: "usr_student1",
  studentName: "Student One",
  seats: 1,
  status: "confirmed",
  createdAt: "2026-12-24T10:00:00.000Z",
  updatedAt: "2026-12-24T10:00:00.000Z",
};
