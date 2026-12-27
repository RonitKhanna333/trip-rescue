# Trip Rescue Chat

An English and Hinglish chatbot for a fictional waitlisted train disruption. Ask it about replacement trips, the refund policy that applies to the original booking, and what to do after a refund timeout. It uses a fixed server-side scenario with synthetic inventory and policies.

Set `GROQ_API_KEY` and `CHAT_ACCESS_CODE` in Vercel Production environment variables and redeploy. Share the demo access code with intended testers. Optionally set `GROQ_MODEL` to override `openai/gpt-oss-20b`. Use `vercel dev` for local testing. Keep the API key server-side.

The local demo database in `lib/demo-db.json` contains one synthetic Jaipur–Delhi trip, five multi-mode alternatives, transfer buffers, seat availability, two policy versions and a timed-out refund event. `lib/retrieve.js` joins those records and evaluates routes against the latest arrival deadline and fare cap. The chat shows the retrieved rows and falls back to an answer computed from those records when Groq is unavailable.
