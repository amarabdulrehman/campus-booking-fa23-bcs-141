/** @jest-environment node */
import { resolveCorrelationId, withCorrelation } from "./correlation";
import { logger } from "./logger";

const withId = (id: string) => new Headers({ "x-correlation-id": id });

test("keeps a safe incoming id and replaces an unsafe or missing one", () => {
  expect(resolveCorrelationId(withId("exam-FA23-BCS-141"))).toBe("exam-FA23-BCS-141");
  expect(resolveCorrelationId(withId('x" injected'))).toMatch(/^req-/);
  expect(resolveCorrelationId(new Headers())).toMatch(/^req-/);
});

test("every line of a request carries its id, and no field from the line before", () => {
  const lines: Record<string, unknown>[] = [];
  const stream = (logger as unknown as Record<symbol, { write: (line: string) => void }>)[
    Object.getOwnPropertySymbols(logger).find((s) => s.description === "pino.stream")!
  ];
  jest.spyOn(stream, "write").mockImplementation((line) => void lines.push(JSON.parse(line)));
  logger.level = "info";

  withCorrelation(withId("exam-1"), () => {
    logger.info({ path: "/resources" }, "first");
    logger.info("second");
  });

  expect(lines.map((line) => line.correlationId)).toEqual(["exam-1", "exam-1"]);
  expect(lines[1]).not.toHaveProperty("path");
});
