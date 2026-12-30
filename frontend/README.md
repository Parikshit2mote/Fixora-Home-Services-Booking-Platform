# Fixora | Home services booking

React, Vite, React Router, Bootstrap and Lucide icons. The customer, provider and admin screens use the same local demo records. You can follow one booking across all three roles.

## Run on Windows

Extract the ZIP into a new folder. Keep your existing Git checkout separate while you try it. Open the extracted frontend folder in VS Code. The terminal should be in the folder containing package.json. Use Node.js 24 with npm.

```cmd
npm ci
npm run dev
```

Open the Local URL printed by Vite. Leave that terminal running. Press Ctrl+C when you finish. For an immediate offline demo, open Fixora-Demo.html from the extracted parent folder in Chrome or Edge. If local files cannot use browser storage, use Vite on localhost.

The offline file and localhost have independent data. Stay in one version and browser profile for the whole presentation. Local data is stored under fixora.classroom.v1. Each tab has its own sign-in. In Login, Reset demo data removes all changes to this demo after confirmation and generates fresh slots for the next seven days.

## Accounts

Open Login or the Demo accounts link in the footer to switch directly between the first three users. Email login works for all five. The initial sample password is **fixora123**.

|Role|Name|Email|
|---|---|---|
|Customer|Aarav Sharma|aarav@fixora.demo|
|Service provider|Rohan Patil|rohan@fixora.demo|
|Admin|Ananya Rao|ananya@fixora.demo|
|Second provider|Vijay Shah|vijay@fixora.demo|
|Pending provider|Mira Desai|mira@fixora.demo|

## Five-minute walkthrough

1. Sign in as Aarav. Save Full home cleaning using the heart. Open Saved, View details, then Book now for Rohan. Choose a slot and address and send the request. The first new request in a fresh demo is #1009.
2. Use Demo accounts to switch to Rohan. Open Jobs, find that number and accept the booking. The customer's bell now has a new notification.
3. Switch to Aarav. Open My bookings, Details, Pay now. Try the Failed outcome and then Retry payment with Success. The booking becomes Confirmed.
4. Switch to Rohan. Open the same job, Start job, then Complete job. Earnings shows a pending payout. On a ₹1,499 service the commission is ₹149.90 and the provider earns ₹1,349.10.
5. Switch to Ananya. In Finance, open Payouts and process the matching booking. Record success, then export the CSV. Switch to Aarav to submit a review from booking details.
6. For a separate refund example, cancel Aarav's confirmed booking #1006 before it starts. Enter a reason and request a refund. Switch to Ananya, then Finance, Refunds, Process and Record success. Check the updated booking in Aarav's account.

## Other checks

- Customer can search by service, provider, category, city or PIN, maximum price, available date and rating. Try a new address, a different default address, a problem photo, or a complaint.
- Provider can set prices, pause offers, publish or block time slots, track jobs, check earnings and read reviews. A new provider can prepare their offers before approval.
- Admin can review Mira in Users, suspend and reactivate accounts, manage catalog entries, inspect bookings, process transfers, resolve complaints and hide reviews. After adding a catalog service, have a verified provider add an offer in My services to make it visible.
- Login, profile edits, password reset with an on-screen demo code, notifications and read status work locally. Use fictional data and sample images under 500 KB only. No identity documents, banking data or real passwords.

## Read the code in this order

1. src/main.jsx mounts React and loads the styles. HashRouter lets page links work from the offline file.
2. src/App.jsx maps URLs to screens. Protected checks the signed-in role before showing a page.
3. src/mocks/sampleData.js creates the 13 local collections. src/context/AppContext.jsx loads the records, saves edits and shares data with pages.
4. src/pages/customer/HomePage.jsx uses state for the search text. Services.jsx uses URL filters. Book.jsx reads a form and calls requestBooking.
5. src/services/marketplace.js checks slots and moves bookings between states. src/services/payment.js handles the simulated payment result, refund and payout. src/pages/Bookings.jsx displays the actions for the current user and booking state.
6. src/pages/provider and src/pages/admin hold role-specific forms. Shared forms and list rows are in src/components. src/utils/report.js builds the CSV.

## Design decisions and limits

The frontend assumes one verified provider per appointment, one booking per slot, payment after acceptance and a 10% commission at completion. Customers can cancel until work starts. A paid cancellation allows a full refund request. Failed refunds can be requested again. The provider can start a future job immediately for the presentation. Appointment times use the device's local clock.

This is a frontend demonstration. Session checks and the password simulation are only for trying screens. Browser storage has a size limit and can be edited or cleared. Data is not shared across devices. Razorpay results, payouts, refunds and verification are simulated. Notifications are in-app only. Photos stay in browser storage. There is no live API, email, SMS or database connection.

For the planned Spring Boot monolith, move authentication, permissions, slot locking, booking rules and prices to the server. Verify payment results there and persist records in MySQL. The marketplace and payment code are separate modules here. They can later call separate APIs if the team splits the backend into two services.

## Verify or rebuild

Run these in frontend. The offline command rebuilds the app and writes Fixora-Demo.html one level above frontend.

```cmd
npm test
npm run lint
npm run build
npm run preview
```

Stop preview with Ctrl+C before running `npm run offline`. The generated dist and node_modules directories are excluded from the source ZIP.

## Using your team repository

Keep a backup of your Day 2 work. Check git status and commit your own pending changes on your feature branch before integrating. Compare this frontend folder with the existing frontend on a separate branch. Copy the source, public images, scripts, tests and configuration together. Do not copy node_modules or dist. Review the diff, run npm ci and the checks above, then follow the team's pull request process into develop.
