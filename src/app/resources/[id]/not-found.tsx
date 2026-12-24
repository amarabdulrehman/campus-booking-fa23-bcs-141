import Link from "next/link";
import { Notice } from "@/components/Notice";

export default function EventNotFound() {
  return (
    <Notice
      title="404: no event with that ID"
      action={
        <Link href="/resources" className="btn btn-primary">
          Browse all events
        </Link>
      }
    >
      Check the link, or search the list of upcoming events.
    </Notice>
  );
}
