import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { serializeTherapistAnswersForStorage } from "./serializeTherapistAnswers.js";

describe("serializeTherapistAnswersForStorage", () => {
  it("passes through plain fields", async () => {
    const out = await serializeTherapistAnswersForStorage({
      email: "a@b.co",
      phoneFull: "+911234567890",
    });
    assert.equal(out.email, "a@b.co");
    assert.equal(out.phoneFull, "+911234567890");
  });

  it("converts a small File to a base64 data URL", async () => {
    const file = new File(["x"], "headshot.png", { type: "image/png" });
    const out = await serializeTherapistAnswersForStorage({ photo: file });
    assert.equal(typeof out.photo, "string");
    assert.ok(out.photo === null || out.photo.startsWith("data:"));
  });

  it("sets photo to null if file exceeds size limit", async () => {
    const big = new File([new Uint8Array(600_000)], "big.png", {
      type: "image/png",
    });
    const out = await serializeTherapistAnswersForStorage({ photo: big });
    assert.equal(out.photo, null);
  });
});
