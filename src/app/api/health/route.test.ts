/** @jest-environment node */
import { GET } from "./route";

const check = () => GET(new Request("http://localhost/api/health"));

beforeEach(() => {
  process.env.API_BASE_URL = "http://api.test";
});
afterEach(() => jest.restoreAllMocks());

describe("GET /api/health", () => {
  test("is 200 when the API is up", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(Response.json({ data: [], meta: {} }));
    const response = await check();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: "healthy",
      uptime: expect.any(Number),
      timestamp: expect.stringMatching(/^\d{4}-\d\d-\d\dT/),
      dependencies: { api: "up" },
    });
  });

  test.each([
    ["cannot be reached", () => Promise.reject(new Error("connect ECONNREFUSED"))],
    ["answers with a 500", () => Promise.resolve(new Response("oops", { status: 500 }))],
  ])("is 503 when the API %s", async (_case, answer) => {
    jest.spyOn(global, "fetch").mockImplementation(answer);
    const response = await check();

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ status: "unhealthy", dependencies: { api: "down" } });
  });
});
