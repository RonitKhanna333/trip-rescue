# Trip Rescue

An independent, browser-based travel disruption simulator inspired by rail waitlists and refund workflows. Open index.html or serve this directory with any static web server.

Compare alternatives against an arrival deadline and fare cap, simulate a sold-out route, and approve a replacement. Update the current policy to see how the original ticket retains its booking-time terms. Request the original refund, then reconcile a timeout against a simulated partner ledger without issuing a second payment.

The linked chatbot report shows English and Hinglish checks against an intentionally faulty stub. The simulator uses synthetic inventory and in-memory state. It resets on reload.

A production integration would require authorized availability, booking, and payment APIs, plus a durable server-side refund ledger and provider idempotency keys.
