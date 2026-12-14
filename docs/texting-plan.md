# Texting plan (Twilio): not built yet

Decided: guest replies go straight to Brandie's phone. Built later.

## Steps
1. **Account.** Brandie (or her web helper) makes a Twilio account in the salon's name and buys one local Virginia number.
2. **Carrier registration (A2P 10DLC).** Register the business and one "customer care" use case in Twilio. Needs business name, address, website, and a sample text. Takes a few days to 2 weeks. Texts are blocked until it's approved.
3. **Server function.** A small function (Supabase Edge Function) holds the Twilio keys. The keys are never in this repo.
4. **Form.** The booking page sends name, phone, service and preferred time to the function. Required checkbox: "Text me about this request." Marketing is a separate, unticked box.
5. **Text to Brandie.** The function texts her: "New request: [name], [service], [time], [phone]."
6. **Replies.** The salon number forwards guest replies to her phone. She replies from the salon number.
7. **Opt-out.** Every first text ends with "Reply STOP to opt out." STOP is honored automatically.
8. **Test.** Fake guest with a 555-01 number first, then one real test with the web helper's phone.
9. **Go live.** Explain it to Brandie (below), then turn the form on.

## Never
- No mass texts, promotions or automatic reminders.
- An inquiry is not marketing consent.
- No keys or passwords in the repo or in chat.

## For Brandie
When someone fills in the form on your website, you get a text with their name, the service they want and when they'd like to come. Text them back from your salon number. Their answers come to your phone. It only texts people who asked, and never sends ads. Booking still happens in GlossGenius.
