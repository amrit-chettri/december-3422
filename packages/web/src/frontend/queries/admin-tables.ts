import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";
import type { AppRouterClient } from "../../shared/rpc-types";

type AdminOrderList = Awaited<ReturnType<AppRouterClient["admin"]["orders"]["list"]>>;
type AdminTableList = Awaited<ReturnType<AppRouterClient["admin"]["tables"]["list"]>>;
type AdminTableDetail = Awaited<ReturnType<AppRouterClient["admin"]["tables"]["get"]>>;

/** Live table grid: SSE updates with a one-second fallback refresh. */
export const useAdminTables = () =>
  useQuery({ ...orpc.admin.tables.list.queryOptions(), refetchInterval: 1_000 });

export const useArchivedTables = (enabled: boolean) =>
  useQuery({ ...orpc.admin.tables.archived.queryOptions(), enabled });

/** Table detail with its active session and bill: SSE updates with a one-second fallback refresh. */
export const useAdminTable = (id: number) =>
  useQuery({ ...orpc.admin.tables.get.queryOptions({ input: { id } }), refetchInterval: 1_000 });

export const useSessionBill = (sessionId: number) =>
  useQuery(orpc.admin.sessions.bill.queryOptions({ input: { id: sessionId } }));

/** Invalidates everything that shows table, session or order state. */
export function useTableInvalidate() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: orpc.admin.tables.key() });
    void qc.invalidateQueries({ queryKey: orpc.checkout.tables.key() });
    void qc.invalidateQueries({ queryKey: orpc.admin.sessions.key() });
    void qc.invalidateQueries({ queryKey: orpc.admin.orders.key() });
    void qc.invalidateQueries({ queryKey: orpc.admin.reports.key() });
  };
}

export function useCloseSession() {
  const qc = useQueryClient();
  const invalidate = useTableInvalidate();
  return useMutation({
    ...orpc.admin.sessions.close.mutationOptions(),
    onMutate: async ({ id }) => {
      await Promise.all([
        qc.cancelQueries({ queryKey: orpc.admin.tables.get.key() }),
        qc.cancelQueries({ queryKey: orpc.admin.tables.list.key() }),
      ]);

      const details = qc.getQueriesData<AdminTableDetail>({ queryKey: orpc.admin.tables.get.key() });
      const lists = qc.getQueriesData<AdminTableList>({ queryKey: orpc.admin.tables.list.key() });
      let tableId: number | undefined;

      for (const [queryKey, detail] of details) {
        if (!detail?.current || detail.current.session.id !== id) continue;
        tableId = detail.table.id;
        const closedAt = new Date();
        const closedSession = {
          id,
          sessionNumber: detail.current.session.sessionNumber,
          sessionStatus: "closed" as const,
          startedAt: detail.current.session.startedAt,
          closedAt,
          orderCount: detail.current.bill.orderCount,
          totalCents: detail.current.bill.totalCents,
        };
        qc.setQueryData<AdminTableDetail>(queryKey, {
          ...detail,
          table: { ...detail.table, activeSessionId: null, status: "available" },
          sessions: [closedSession, ...detail.sessions.filter((session) => session.id !== id)],
          current: null,
        });
      }

      if (tableId !== undefined) {
        qc.setQueriesData<AdminTableList>({ queryKey: orpc.admin.tables.list.key() }, (tables) =>
          tables?.map((table) => table.id === tableId ? { ...table, status: "available", activeSession: null } : table),
        );
      }

      return { details, lists };
    },
    onError: (_error, _variables, context) => {
      if (!context) return;
      for (const [queryKey, data] of context.details) qc.setQueryData(queryKey, data);
      for (const [queryKey, data] of context.lists) qc.setQueryData(queryKey, data);
      invalidate();
    },
    onSuccess: () => invalidate(),
  });
}

export function useSetDiscount() {
  const invalidate = useTableInvalidate();
  return useMutation({
    ...orpc.admin.sessions.setDiscount.mutationOptions(),
    onSuccess: () => invalidate(),
  });
}

export function useSetTableStatus() {
  const invalidate = useTableInvalidate();
  return useMutation({
    ...orpc.admin.tables.update.mutationOptions(),
    onSuccess: () => invalidate(),
  });
}

export function useCreateTable() {
  const invalidate = useTableInvalidate();
  return useMutation({
    ...orpc.admin.tables.create.mutationOptions(),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  const invalidate = useTableInvalidate();
  return useMutation({
    ...orpc.admin.orders.updateStatus.mutationOptions(),
    onMutate: async ({ orderId, status }) => {
      await Promise.all([
        qc.cancelQueries({ queryKey: orpc.admin.orders.list.key() }),
        qc.cancelQueries({ queryKey: orpc.admin.tables.get.key() }),
      ]);

      const orderLists = qc.getQueriesData<AdminOrderList>({ queryKey: orpc.admin.orders.list.key() });
      const tableDetails = qc.getQueriesData<AdminTableDetail>({ queryKey: orpc.admin.tables.get.key() });

      qc.setQueriesData<AdminOrderList>({ queryKey: orpc.admin.orders.list.key() }, (data) =>
        data ? {
          ...data,
          orders: data.orders.map((order) => order.id === orderId ? { ...order, status } : order),
        } : data,
      );
      qc.setQueriesData<AdminTableDetail>({ queryKey: orpc.admin.tables.get.key() }, (data) =>
        data?.current ? {
          ...data,
          current: {
            ...data.current,
            orders: data.current.orders.map((order) => order.id === orderId ? { ...order, status } : order),
          },
        } : data,
      );

      return { orderLists, tableDetails };
    },
    onError: (_error, _variables, context) => {
      if (!context) return;
      for (const [queryKey, data] of context.orderLists) qc.setQueryData(queryKey, data);
      for (const [queryKey, data] of context.tableDetails) qc.setQueryData(queryKey, data);
      invalidate();
    },
    onSuccess: () => invalidate(),
  });
}

export function useRemoveTable() {
  const invalidate = useTableInvalidate();
  return useMutation({
    ...orpc.admin.tables.remove.mutationOptions(),
    onSuccess: () => invalidate(),
  });
}
