"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestJson } from "@/lib/request";
import type { Booking, Page, Resource } from "@/lib/types";

export const bookingKeys = {
  mine: ["bookings", "mine"] as const,
  events: ["events", "options"] as const,
};

/** A booking that is on screen but not yet confirmed by the API. */
export type BookingRow = Booking & { optimistic?: boolean };

export function useMyBookings() {
  return useQuery({
    queryKey: bookingKeys.mine,
    queryFn: async () => (await requestJson<{ data: BookingRow[] }>("/api/bookings")).data,
  });
}

export function useEventOptions() {
  return useQuery({
    queryKey: bookingKeys.events,
    queryFn: async () => (await requestJson<Page<Resource>>("/api/resources?limit=100")).data,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ event, seats }: { event: Resource; seats: number }) =>
      requestJson<Booking>("/api/bookings", { method: "POST", body: { resourceId: event.id, seats } }),

    // 1. Before the request: stop refetches that could overwrite us, remember the list, show the new row.
    onMutate: async ({ event, seats }) => {
      await queryClient.cancelQueries({ queryKey: bookingKeys.mine });
      const previous = queryClient.getQueryData<BookingRow[]>(bookingKeys.mine);
      const now = new Date().toISOString();
      const row: BookingRow = {
        id: `optimistic-${now}`,
        resourceId: event.id,
        resourceTitle: event.title,
        category: event.category,
        venue: event.venue,
        startsAt: event.startsAt,
        studentId: "",
        studentName: "",
        seats,
        status: "pending",
        createdAt: now,
        updatedAt: now,
        optimistic: true,
      };
      queryClient.setQueryData<BookingRow[]>(bookingKeys.mine, (old = []) => [row, ...old]);
      return { previous };
    },

    // 2. The API said no: put the list back exactly as it was.
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(bookingKeys.mine, context.previous);
      else void queryClient.resetQueries({ queryKey: bookingKeys.mine });
    },

    // 3. Either way the server has the final word on the list and on the seats left.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: bookingKeys.mine });
      void queryClient.invalidateQueries({ queryKey: bookingKeys.events });
    },
  });
}
