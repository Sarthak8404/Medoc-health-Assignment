About the Project

This project is a backend service for allocating OPD tokens to doctors based on time slots.
Each doctor works in fixed time slots and each slot has a maximum capacity.

Patients can come from different sources like online booking, walk-in, paid priority, follow-up, or emergency.
The system handles priorities, cancellations, and emergency cases while making sure slot capacity is not exceeded.

Assumptions

Each token belongs to one doctor and one time slot

Each slot has a fixed maximum capacity

Emergency patients have the highest priority

Lower priority patients can be moved to a waitlist

Data is stored in memory (no database)

The service is meant to run locally

Priority Logic

Different patient sources have different priorities:

Emergency – Highest priority

Paid patients

Follow-up patients

Online bookings

Walk-in patients – Lowest priority

When a slot is full and a higher priority patient comes in, a lower priority token is moved to the waitlist.

Token Allocation Logic

If the slot has space, the token is confirmed.

If the slot is full:

The lowest priority token is found.

If the new token has higher priority, the old one is moved to the waitlist.

Otherwise, the new token goes to the waitlist.

Slot capacity is never exceeded.

Handling Special Cases
Emergency Patients

Emergency tokens can replace any lower priority token in a full slot.

Cancellations

When a token is cancelled, the highest priority token from the waitlist is moved to the active list.

No-Shows

No-show handling can be added by marking tokens inactive after a timeout (not implemented here to keep things simple).

API Endpoints
Create Token
POST /tokens

{
"patientId": "P1",
"slotId": "D1-9AM",
"source": "ONLINE"
}

Cancel Token
POST /tokens/:slotId/:tokenId/cancel

Slot Status
GET /slots/:slotId/status

Sample Setup

The system is initialized with 3 doctors and multiple slots with different capacities.
This helps simulate one full OPD day.

How to Run
Requirements

Node.js (v16 or above)

Steps
npm install express
node server.js

Server runs on:

http://localhost:3000

Testing

The APIs were tested using Postman and curl by:

Filling slots to capacity

Adding higher priority and emergency tokens

Cancelling tokens and checking waitlist promotion

Checking slot status

Trade-offs and Limitations

Data is stored in memory, so it resets when the server restarts

No authentication or deployment is included

Code is kept in a single file for simplicity

Conclusion

This project focuses on implementing the core logic of OPD token allocation with priorities and real-world scenarios.
The goal was to keep the solution simple, clear, and easy to understand.
