import test from "node:test";
import assert from "node:assert/strict";
import { compare } from "../public/js/readers/editions.js";
test("insertions and edits preserve subsequent positions", () => {
  assert.deepEqual(
    compare(["A", "the red fox", "B"], ["A", "new", "the blue fox", "B"]).rows,
    [
      [0, 0, "Same"],
      [null, 1, "Added"],
      [1, 2, "Edited"],
      [2, 3, "Same"],
    ],
  );
});
test("folding and long unmatched sections", () => {
  assert.equal(compare(["Hello!"], ["hello"], true).rows[0][2], "Same");
  assert.equal(
    compare(Array(300).fill("a"), Array(300).fill("b")).approximate,
    true,
  );
});
test("repeated lines preserve both texts without omissions", () => {
  for (let n = 0; n < 100; n++) {
    const make = (k) =>
      Array.from({ length: k }, (_, i) => String((i * i + n) % 11));
    const inputs = [make(n), make(100 - n).reverse()];
    const { rows } = compare(...inputs);
    inputs.forEach((arr, k) =>
      assert.deepEqual(
        rows.map((r) => r[k]).filter((i) => i !== null),
        arr.map((_, i) => i),
      ),
    );
  }
});
