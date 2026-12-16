import { Hono } from "hono";
import { auth } from "../auth";
import { db } from "../database/backend";
import { accessStatus, readAccess } from "../services/billing";
import { membershipRole } from "../services/restaurants";
import { roleOnSurface } from "../surface";
import { subscribeAdminChanges } from "../services/admin-events";

export const adminEvents = new Hono();

adminEvents.get("/api/admin/events", async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session || !roleOnSurface(session.user.role) || session.user.role !== "admin") {
    return c.text("Administrator access required", 401);
  }

  const restaurantId = (session.session as typeof session.session & { activeRestaurantId?: number | null }).activeRestaurantId;
  if (!restaurantId) return c.text("Choose a restaurant first", 412);

  const requestedRestaurantId = Number(c.req.query("restaurantId"));
  if (!Number.isSafeInteger(requestedRestaurantId) || requestedRestaurantId !== restaurantId) {
    return c.text("Restaurant changed. Refresh the dashboard.", 412);
  }

  if (!(await membershipRole(db, session.user.id, restaurantId))) {
    return c.text("Administrator is not a member of this restaurant", 403);
  }
  const access = accessStatus(await readAccess(db, restaurantId));
  if (access !== "active" && access !== "grandfathered") {
    return c.text("Restaurant access is locked", 403);
  }

  const encoder = new TextEncoder();
  let cleanup = () => {};
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const unsubscribe = subscribeAdminChanges(restaurantId, (change) => {
        enqueue(`event: admin-change\ndata: ${change}\n\n`);
      });
      const keepAlive = setInterval(() => enqueue(": keepalive\n\n"), 20_000);

      function stop() {
        if (!open) return;
        open = false;
        unsubscribe();
        clearInterval(keepAlive);
        c.req.raw.signal.removeEventListener("abort", stop);
      }

      function enqueue(message: string) {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(message));
        } catch {
          stop();
        }
      }

      cleanup = stop;
      c.req.raw.signal.addEventListener("abort", stop, { once: true });
      enqueue(": connected\n\n");
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
});
