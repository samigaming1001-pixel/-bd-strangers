# BD Strangers

A starter anonymous one-to-one text chat app using Node.js, Express and Socket.IO.

## Run locally

1. Install Node.js (LTS) from https://nodejs.org/
2. Open a terminal in this folder.
3. Run `npm install`
4. Run `npm start`
5. Open http://localhost:3000 in two separate browser windows to test matching.

## Deploy free for a prototype

1. Create a GitHub account and a new repository named `bd-strangers`.
2. Upload all files in this folder to the repository (keep `public` as a folder).
3. Create a Render account at https://render.com/
4. Choose **New + → Web Service**, connect the GitHub repository.
5. Set Build Command to `npm install` and Start Command to `npm start`.
6. Choose the Free instance and deploy.
7. Open the `onrender.com` URL from two different browsers/devices to test.

Free Render web services sleep after 15 minutes of inactivity and may take about a minute to wake up. This is suitable for a prototype, not a dependable public production service.

## Important before public launch

This is a learning prototype, not a fully moderated production service. The report action only ends the chat and writes a generic server log; it does not create a reviewable report. Add real moderation, abuse prevention, privacy policy, terms, stronger age assurance, and security testing before inviting the public. Do not collect or expose personal information. Chat messages are relayed live and are not saved by this starter app.
