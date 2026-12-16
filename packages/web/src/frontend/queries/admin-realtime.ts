import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export function useAdminRealtime(restaurantId: number | undefined, enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!restaurantId || !enabled) return;

    const events = new EventSource(`/api/admin/events?restaurantId=${restaurantId}`);
    const onChange = (event: Event) => {
      const change = (event as MessageEvent<string>).data;
      if (change === "orders") {
        void queryClient.invalidateQueries({ queryKey: orpc.admin.orders.key() });
      } else if (change === "tables") {
        void queryClient.invalidateQueries({ queryKey: orpc.admin.tables.key() });
      }
    };

    events.addEventListener("admin-change", onChange);
    return () => {
      events.removeEventListener("admin-change", onChange);
      events.close();
    };
  }, [enabled, queryClient, restaurantId]);
}
