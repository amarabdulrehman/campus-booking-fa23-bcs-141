import { render, screen } from "@testing-library/react";
import { event } from "../../../test/fixtures";
import { ResourceCard } from "./ResourceCard";

describe("ResourceCard", () => {
  test("shows how many seats are available and links to the event", () => {
    render(<ResourceCard resource={event} />);

    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("seats left")).toBeInTheDocument();
    expect(screen.getByText("of 60")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Final Year Project Expo" })).toHaveAttribute("href", "/resources/evt_207");
  });

  test("says so when no seats are left", () => {
    render(<ResourceCard resource={{ ...event, seatsAvailable: 0 }} />);

    expect(screen.getByText("No seats left")).toBeInTheDocument();
    expect(screen.queryByText("of 60")).not.toBeInTheDocument();
  });
});
