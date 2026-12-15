import { expect, test } from "bun:test";
import { restaurantDisplayName } from "../src/frontend/lib/restaurant-name";

test("displays the legacy restaurant name as Mounoon without changing custom names", () => {
  expect(restaurantDisplayName("Himalayan Kitchen")).toBe("Mounoon");
  expect(restaurantDisplayName("Custom Restaurant")).toBe("Custom Restaurant");
});
