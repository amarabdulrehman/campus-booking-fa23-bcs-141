import { ImageResponse } from "next/og";
import { STUDENT } from "@/lib/student";

export const alt = "Campus Booking: your seat at every campus event";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const STUBS = ["#ffc53d", "#67d2ad", "#8dbcff", "#b8a1f6", "#ff9276"];

/** The picture shown when a link to the site is shared. Built once, with the static pages. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#052e27", color: "white" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: 72 }}>
          <div style={{ fontSize: 36 }}>Campus Booking</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 96, lineHeight: 1, letterSpacing: -4 }}>
            <span>Your seat at every</span>
            <span style={{ color: "#ffc53d" }}>campus event</span>
          </div>
          <div style={{ fontSize: 30 }}>{`${STUDENT.name}, ${STUDENT.regNo}`}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: 190 }}>
          {STUBS.map((background) => (
            <div key={background} style={{ flex: 1, background }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
