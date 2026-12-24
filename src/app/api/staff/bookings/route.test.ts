/** @jest-environment node */
// Calls the Route Handler directly, so middleware never runs: the handler must protect itself.
import { auth } from "@/auth";
import { listAllBookings } from "@/lib/api";
import { booking } from "../../../../../test/fixtures";
import { GET } from "./route";

jest.mock("@/auth", () => ({ auth: jest.fn() }));
jest.mock("next-auth/jwt", () => ({ getToken: async () => ({ accessToken: "api-token" }) }));
jest.mock("next/headers", () => ({ headers: async () => new Headers() }));
jest.mock("@/lib/api", () => ({ listAllBookings: jest.fn() }));

const signInAs = (role: string | null) =>
  (auth as unknown as jest.Mock).mockResolvedValue(role && { user: { id: "u1", role } });
const get = () => GET(new Request("http://localhost/api/staff/bookings"));

beforeEach(() => (listAllBookings as jest.Mock).mockReset().mockResolvedValue([booking]));

describe("GET /api/staff/bookings", () => {
  test.each([
    ["nobody is signed in", null, 401],
    ["a student is signed in", "student", 403],
  ])("refuses when %s", async (_case, role, status) => {
    signInAs(role);
    const response = await get();

    expect(response.status).toBe(status);
    expect(listAllBookings).not.toHaveBeenCalled();
  });

  test("returns every booking to staff", async () => {
    signInAs("staff");
    const response = await get();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [booking] });
    expect(listAllBookings).toHaveBeenCalledWith("api-token");
  });
});
