import { defineConfig, devices } from "@playwright/test";

// The suite starts its own API and web app on spare ports. The API runs on an in-memory
// database that is seeded at startup, so every run begins from the same state.
const API_URL = "http://localhost:4100";
const WEB_URL = "http://localhost:4101";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: { baseURL: WEB_URL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npm --prefix backend start",
      url: `${API_URL}/health`,
      env: { PORT: "4100", DATABASE_URL: "", JWT_SECRET: "e2e-only", LOG_LEVEL: "warn" },
    },
    {
      command: "npm run build && npx next start -p 4101",
      url: WEB_URL,
      timeout: 180_000,
      env: { API_BASE_URL: API_URL, AUTH_SECRET: "e2e-only-secret-never-used-in-production", LOG_LEVEL: "warn" },
    },
  ],
});
