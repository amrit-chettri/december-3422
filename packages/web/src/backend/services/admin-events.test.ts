import { expect, test } from "bun:test";
import { publishAdminChanges, subscribeAdminChanges } from "./admin-events";

test("admin change notifications are tenant-scoped and stop after unsubscribe", () => {
  const firstRestaurant: string[] = [];
  const secondRestaurant: string[] = [];
  const unsubscribe = subscribeAdminChanges(11, (change) => firstRestaurant.push(change));
  const unsubscribeSecond = subscribeAdminChanges(12, (change) => secondRestaurant.push(change));

  publishAdminChanges(11, "orders", "tables");
  publishAdminChanges(12, "orders");
  unsubscribe();
  unsubscribeSecond();
  publishAdminChanges(11, "tables");
  publishAdminChanges(12, "orders");

  expect(firstRestaurant).toEqual(["orders", "tables"]);
  expect(secondRestaurant).toEqual(["orders"]);
});
