import assert from "node:assert/strict";
import { catalogHref, catalogWhere, priceCents, readCatalogFilters } from "./catalog.ts";

const filters = await readCatalogFilters(Promise.resolve({
  q: "porsche",
  minPrice: "100000,50",
  maxPrice: "900000",
  year: "2022",
  maxKm: "30000",
  sort: "menor",
}));

assert.equal(filters.sort, "menor");
assert.equal(priceCents(filters.minPrice), 10000050);
assert.deepEqual(catalogWhere(filters).priceCents, { gte: 10000050, lte: 90000000 });
assert.equal(catalogWhere(filters).yearModel, 2022);
assert.equal(catalogWhere(filters).status, "AVAILABLE");
assert.equal(catalogWhere(filters).OR.length, 3);
const pageTwo = catalogHref(filters, { page: "2" });
assert.match(pageTwo, /q=porsche/);
assert.match(pageTwo, /minPrice=100000.5/);
assert.match(pageTwo, /page=2/);
assert.equal((await readCatalogFilters(Promise.resolve({ year: "20", page: "0" }))).year, "");
assert.equal((await readCatalogFilters(Promise.resolve({ page: "0" }))).page, "1");

console.log("Catalog filters: OK");
