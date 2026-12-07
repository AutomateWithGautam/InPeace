import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { movedAmount, pickSwitchableBooking } from "./therapistSwitch.js";

const now = new Date("2026-12-07T10:00:00Z");
const day = 24 * 60 * 60 * 1000;
const ago = (d) => new Date(now.getTime() - d * day);

describe("pickSwitchableBooking", () => {
  const base = { paymentStatus: "paid", status: "paid", therapist: { _id: "t1" }, sessionsTotal: 1, sessionsUsed: 0 };

  it("allows Starter Care before its session is booked", () => {
    assert.ok(pickSwitchableBooking([{ ...base, planType: "starter" }], now));
  });
  it("blocks Starter Care once its session is used", () => {
    assert.equal(pickSwitchableBooking([{ ...base, planType: "starter", sessionsUsed: 1 }], now), null);
  });
  it("allows Advanced Care even with every session this month used", () => {
    assert.ok(pickSwitchableBooking([{ ...base, planType: "advanced", sessionsTotal: 3, sessionsUsed: 3 }], now));
  });
  it("blocks cancelled, ended, refunded or unpaid plans", () => {
    const adv = { ...base, planType: "advanced", sessionsTotal: 3 };
    for (const b of [
      { ...adv, status: "cancelled" },
      { ...adv, accessEndsAt: ago(1) },
      { ...adv, refundedAt: ago(2) },
      { ...adv, paymentStatus: "pending" },
      { ...adv, therapist: null },
    ]) {
      assert.equal(pickSwitchableBooking([b], now), null);
    }
  });
  it("allows a cancelled-at-period-end plan while it still runs", () => {
    assert.ok(pickSwitchableBooking([{ ...base, planType: "advanced", sessionsTotal: 3, accessEndsAt: new Date(now.getTime() + day) }], now));
  });
});

describe("movedAmount", () => {
  const earning = (over = {}) => ({ grossAmount: 4000, receivedAt: ago(5), ...over });
  const adv = (over = {}) => ({ planType: "advanced", sessionsTotal: 3, sessionsUsed: 0, sessionsResetAt: ago(5), ...over });

  it("moves the whole Starter payment when the session wasn't used", () => {
    assert.equal(movedAmount({ planType: "starter", sessionsUsed: 0 }, earning({ grossAmount: 1200 }), now), 1200);
  });
  it("moves nothing for a used Starter session", () => {
    assert.equal(movedAmount({ planType: "starter", sessionsUsed: 1 }, earning({ grossAmount: 1200 }), now), 0);
  });
  it("splits Advanced Care by sessions left this month", () => {
    assert.equal(movedAmount(adv({ sessionsUsed: 0 }), earning(), now), 4000);
    assert.equal(movedAmount(adv({ sessionsUsed: 1 }), earning(), now), 2666.67);
    assert.equal(movedAmount(adv({ sessionsUsed: 2 }), earning(), now), 1333.33);
    assert.equal(movedAmount(adv({ sessionsUsed: 3 }), earning(), now), 0);
  });
  it("counts a renewal recorded a moment before the sessions were refilled", () => {
    assert.equal(movedAmount(adv({ sessionsResetAt: ago(5) }), earning({ receivedAt: new Date(ago(5).getTime() - 1000) }), now), 4000);
  });
  it("leaves last month's payment alone", () => {
    assert.equal(movedAmount(adv({ sessionsResetAt: ago(3) }), earning({ receivedAt: ago(33) }), now), 0);
    assert.equal(movedAmount(adv({ sessionsResetAt: undefined }), earning({ receivedAt: ago(45) }), now), 0);
  });
});
