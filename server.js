/**
 * OPD Token Allocation Engine
 * CommonJS | Node.js | Express
 */

const express = require("express");
const crypto = require("crypto"); // ✅ built-in

const app = express();
app.use(express.json());

/* ---------------- PRIORITY RULES ---------------- */

const PRIORITY = {
  EMERGENCY: 100,
  PAID: 80,
  FOLLOW_UP: 60,
  ONLINE: 40,
  WALK_IN: 20,
};

/* ---------------- IN-MEMORY STORE ---------------- */

const slots = new Map();

/*
slot = {
  slotId,
  doctorId,
  capacity,
  activeTokens: [],
  waitlist: []
}
*/

function createSlot(slotId, doctorId, capacity) {
  slots.set(slotId, {
    slotId,
    doctorId,
    capacity,
    activeTokens: [],
    waitlist: [],
  });
}

/* ---------------- CORE ALGORITHM ---------------- */

function allocateToken({ patientId, slotId, source }) {
  const slot = slots.get(slotId);
  if (!slot) {
    return { error: "Invalid slot" };
  }

  const token = {
    tokenId: crypto.randomUUID(), // ✅ FIXED
    patientId,
    source,
    priority: PRIORITY[source],
    status: "ACTIVE",
  };

  // Case 1: Slot has space
  if (slot.activeTokens.length < slot.capacity) {
    slot.activeTokens.push(token);
    return { status: "CONFIRMED", token };
  }

  // Case 2: Slot full → find lowest priority
  const lowest = slot.activeTokens.reduce(
    (min, t) => (t.priority < min.priority ? t : min),
    slot.activeTokens[0],
  );

  if (token.priority > lowest.priority) {
    slot.activeTokens = slot.activeTokens.filter(
      (t) => t.tokenId !== lowest.tokenId,
    );

    lowest.status = "WAITLISTED";
    slot.waitlist.push(lowest);

    slot.activeTokens.push(token);
    return { status: "REALLOCATED", token };
  }

  // Case 3: Waitlist
  token.status = "WAITLISTED";
  slot.waitlist.push(token);
  return { status: "WAITLISTED", token };
}

function cancelToken(slotId, tokenId) {
  const slot = slots.get(slotId);
  if (!slot) return;

  slot.activeTokens = slot.activeTokens.filter((t) => t.tokenId !== tokenId);

  if (slot.waitlist.length > 0) {
    slot.waitlist.sort((a, b) => b.priority - a.priority);
    const promoted = slot.waitlist.shift();
    promoted.status = "ACTIVE";
    slot.activeTokens.push(promoted);
  }
}

/* ---------------- API ENDPOINTS ---------------- */

app.post("/tokens", (req, res) => {
  const result = allocateToken(req.body);
  res.json(result);
});

app.post("/tokens/:slotId/:tokenId/cancel", (req, res) => {
  cancelToken(req.params.slotId, req.params.tokenId);
  res.json({ status: "CANCELLED" });
});

app.get("/slots/:slotId/status", (req, res) => {
  const slot = slots.get(req.params.slotId);
  if (!slot) {
    return res.status(404).json({ error: "Slot not found" });
  }

  res.json({
    slotId: slot.slotId,
    doctorId: slot.doctorId,
    capacity: slot.capacity,
    activeTokens: slot.activeTokens.length,
    waitlist: slot.waitlist.length,
  });
});

/* ---------------- SAMPLE DATA ---------------- */

createSlot("D1-9AM", "D1", 5);
createSlot("D1-10AM", "D1", 5);

createSlot("D2-10AM", "D2", 4);
createSlot("D2-11AM", "D2", 4);

createSlot("D3-9AM", "D3", 6);

/* ---------------- START SERVER ---------------- */

app.listen(3000, () => {
  console.log("✅ OPD Token Engine running on port 3000");
});
