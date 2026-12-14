import { expect, test } from "bun:test";
import { storefrontMenuFromSearch } from "../src/frontend/lib/storefront";

test("staff sign-in returns to the requested restaurant menu", () => {
  expect(storefrontMenuFromSearch("?restaurantId=24")).toBe("/r/24/menu");
});

test("staff sign-in without restaurant context returns to the default menu", () => {
  expect(storefrontMenuFromSearch("")).toBe("/menu");
});

test("invalid or ambiguous restaurant context never falls back to another restaurant", () => {
  expect(storefrontMenuFromSearch("?restaurantId=0")).toBeNull();
  expect(storefrontMenuFromSearch("?restaurantId=24x")).toBeNull();
  expect(storefrontMenuFromSearch("?restaurantId=24&restaurantId=25")).toBeNull();
  expect(storefrontMenuFromSearch("?restaurantId=9007199254740992")).toBeNull();
});
