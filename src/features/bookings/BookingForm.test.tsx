import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Booking } from "@/lib/types";
import { booking, event } from "../../../test/fixtures";
import { BookingForm } from "./BookingForm";
import { BookingList } from "./BookingList";

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;

/** A stand-in for our Route Handlers. The test decides when, and how, a POST is answered. */
function mockApi() {
  let answer!: (response: Response) => void;
  const saved: Booking[] = [booking];
  const post = jest.fn(() => new Promise<Response>((resolve) => (answer = resolve)));
  global.fetch = jest.fn(async (url, init) => {
    if (init?.method === "POST") return post();
    if (String(url).startsWith("/api/resources")) return reply(200, { data: [event] });
    return reply(200, { data: [...saved] });
  }) as typeof fetch;
  return { post, saved, answer: (status: number, body: unknown) => answer(reply(status, body)) };
}

function renderDashboard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <BookingForm />
      <BookingList />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

async function reserveExpo(user: ReturnType<typeof userEvent.setup>, seats: string) {
  await screen.findByRole("option", { name: /Final Year Project Expo/ });
  await user.selectOptions(screen.getByLabelText("Event"), event.id);
  await user.clear(screen.getByLabelText("Seats"));
  await user.type(screen.getByLabelText("Seats"), seats);
  await user.click(screen.getByRole("button", { name: "Reserve" }));
}

const list = () => within(screen.getByRole("list", { name: "Your bookings" }));

describe("BookingForm", () => {
  test("shows validation messages for empty input and sends nothing", async () => {
    const api = mockApi();
    const user = renderDashboard();

    await user.clear(screen.getByLabelText("Seats"));
    await user.click(screen.getByRole("button", { name: "Reserve" }));

    expect(screen.getByText("Choose an event", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText("Enter a whole number from 1 to 5")).toBeInTheDocument();
    expect(screen.getByLabelText("Event")).toBeInvalid();
    expect(api.post).not.toHaveBeenCalled();
  });

  test("adds the booking to the list before the API answers, then keeps it", async () => {
    const api = mockApi();
    const user = renderDashboard();
    await screen.findByText(booking.resourceTitle);

    await reserveExpo(user, "2");
    expect(await list().findByText(event.title)).toBeInTheDocument();
    expect(list().getByText("Saving…")).toBeInTheDocument();

    const created: Booking = { ...booking, id: "bkg_2", resourceId: event.id, resourceTitle: event.title, seats: 2, status: "pending" };
    api.saved.unshift(created);
    api.answer(201, created);

    expect(await list().findByText("pending")).toBeInTheDocument();
    expect(list().queryByText("Saving…")).not.toBeInTheDocument();
    expect(list().getAllByRole("listitem")).toHaveLength(2);
  });

  test("on a 409, rolls the booking back and shows the API's message", async () => {
    const api = mockApi();
    const user = renderDashboard();
    await screen.findByText(booking.resourceTitle);

    await reserveExpo(user, "3");
    expect(await list().findByText(event.title)).toBeInTheDocument();

    const message = "No seats left for a booking of 3: only 2 available";
    api.answer(409, { error: { status: 409, code: "NO_SEATS_LEFT", message } });

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    await waitFor(() => expect(list().queryByText(event.title)).not.toBeInTheDocument());
    expect(list().getByText(booking.resourceTitle)).toBeInTheDocument();
  });
});
