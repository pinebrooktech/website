import { scanAccess } from "@/lib/dpdpa/route";
import { bookableStarts, bookingWindow } from "@/lib/expert-slots";
import { busyTimes, calendarConfigured } from "@/lib/google-calendar";

export const dynamic = "force-dynamic";

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await scanAccess(`/api/dpdpa/scans/${id}/slots`, id);
  if (access instanceof Response) return access;
  if (access.viewer.tier !== "client") return reply({ message: "Only customers on the Full plan can book a call." }, 403);
  if (!calendarConfigured) return reply({ message: "Booking is not available right now." }, 503);
  try {
    const now = new Date();
    return reply({ slots: bookableStarts(now, await busyTimes(bookingWindow(now))) });
  } catch (error) {
    console.error("Expert call free times not loaded", error);
    return reply({ message: "Booking is not available right now." }, 503);
  }
}
