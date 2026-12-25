import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addMonths,
  getNextDeliveries,
  isDeliveryDay,
  isValidDay,
} from "../src/utils/dates.js";

test("month end dates clamp and return to the original day", () => {
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(addMonths("2027-01-31", 1), "2027-02-28");
  assert.equal(isDeliveryDay("2028-01-31", 2, "2028-03-31"), true);
  assert.equal(isDeliveryDay("2028-01-31", 2, "2028-03-29"), false);
  assert.equal(isValidDay("2027-02-29"), false);
});
test("skips, cadence and pauses control delivery previews", () => {
  const plan = { start: "2027-03-07", skips: ["2027-03-21"], frequency: 1 };
  assert.deepEqual(getNextDeliveries(plan, "2027-03-08"), [
    "2027-04-04",
    "2027-04-18",
    "2027-05-02",
  ]);
  assert.deepEqual(
    getNextDeliveries({ ...plan, paused: true }, "2027-03-08"),
    [],
  );
  assert.deepEqual(getNextDeliveries({ ...plan, frequency: 0 }, "2027-03-01"), [
    "2027-03-07",
    "2027-03-14",
    "2027-03-28",
  ]);
});
