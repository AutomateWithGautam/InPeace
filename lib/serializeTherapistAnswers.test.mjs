import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { serializeTherapistAnswersForStorage } from "./serializeTherapistAnswers.js";

describe("serializeTherapistAnswersForStorage", () => {
  it("passes through plain fields", () => {
    const out = serializeTherapistAnswersForStorage({
      email: "a@b.co",
      phoneFull: "+911234567890",
    });
    assert.equal(out.email, "a@b.co");
    assert.equal(out.phoneFull, "+911234567890");
  });

  it("replaces File with name, size, type metadata", () => {
    const file = new File(["x"], "headshot.png", { type: "image/png" });
    const out = serializeTherapistAnswersForStorage({ photo: file });
    assert.deepEqual(out.photo, {
      name: "headshot.png",
      size: file.size,
      type: "image/png",
    });
  });
});
