import { expect, test } from "bun:test";
import { pageItems } from "../src/frontend/components/pagination";

test("pagination returns ten items and advances through the remaining items", () => {
  const items = Array.from({ length: 21 }, (_, index) => index + 1);

  expect(pageItems(items, 1).items).toEqual(items.slice(0, 10));
  expect(pageItems(items, 2).items).toEqual(items.slice(10, 20));
  expect(pageItems(items, 3).items).toEqual([21]);
});

test("pagination clamps out-of-range and invalid page numbers", () => {
  const items = Array.from({ length: 12 }, (_, index) => index + 1);

  expect(pageItems(items, 4)).toMatchObject({ currentPage: 2, items: [11, 12] });
  expect(pageItems(items, 0)).toMatchObject({ currentPage: 1, items: items.slice(0, 10) });
  expect(pageItems([], 1)).toMatchObject({ currentPage: 1, pageCount: 1, items: [] });
});
