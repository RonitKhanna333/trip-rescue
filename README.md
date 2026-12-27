# Trip Rescue

An independent, browser-based travel disruption simulator inspired by rail waitlists and refund workflows. Open index.html or serve this directory with any static web server.

Compare alternatives against an arrival deadline and fare cap, simulate a sold-out route, and approve a replacement. Update the current policy to see how the original ticket retains its booking-time terms. Request the original refund, then reconcile a timeout against a simulated partner ledger without issuing a second payment.

The linked chatbot report shows English and Hinglish checks against an intentionally faulty stub. The simulator uses synthetic inventory and in-memory state. It resets on reload.

A production integration would require authorized availability, booking, and payment APIs, plus a durable server-side refund ledger and provider idempotency keys.

## Groq chat

Set `GROQ_API_KEY` and `CHAT_ACCESS_CODE` in Vercel Production environment variables, then redeploy. Choose a long random demo access code and share it only with intended testers. Optionally set `GROQ_MODEL` to override the default `openai/gpt-oss-20b`. Use `vercel dev` for local serverless testing or open the deployed site. Keep the API key server-side.

Chat explains the current simulator state in English or Hinglish. All booking and refund actions remain in the simulator controls.
