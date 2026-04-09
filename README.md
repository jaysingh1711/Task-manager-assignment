# Task Manager App

Hi! Thanks for taking the time to review my submission. 

I've built this Task Manager keeping things simple but solid — it uses a Node/Express backend and plain Vanilla JS/HTML/CSS for the frontend. I wanted to keep it lightweight and focus on the core fundamentals without dropping in a giant React boilerplate for a simple app.

## What's Inside?

### Features 
- **Frontend**: A custom dark-themed UI. You can add, delete, and check off tasks. I also tossed in a few little extras — tasks can be filtered (All/Active/Completed), and if you click the edit button, you can change the task title inline! We also have simple loading states and error notifications if the server acts up.
- **Backend**: A straightforward Express REST API that handles all the required operations. 
- **Storage**: I used a simple JSON file (`db.json`) as a mock database instead of setting up a heavy DB. It gets the job done perfectly for this assignment and actually persists your data if you restart the server.

## How to run it

### The easy way (Docker)
I added a `docker-compose.yml` file to make running it locally a breeze. 
1. Just open your terminal in the root of the project.
2. Run:
   ```bash
   docker-compose up --build
   ```
3. Open `http://localhost:8080` in your browser. (The backend will be running on `locahost:3001` in the background).

### The regular way (Node.js)
If you don't have Docker spinning:
1. `cd backend`, run `npm install`, and then `npm start`. This gets the API going on port 3001.
2. For the frontend, you'll just need to serve the `frontend` folder. You can use VS Code Live Server or just run `npx serve` inside the frontend directory.

## A few notes on my approach
- **Vanilla JS over a Framework**: I decided to skip React/Vue because I wanted to show that I'm comfortable dealing directly with the DOM and Fetch API. It felt like the right scope for a 1-2 hour limit while keeping the codebase snappy.
- **Optimistic UI**: I added optimistic UI updates for checking off tasks — meaning the checkbox updates instantly so it feels fast, but if the API happens to fail, it'll quietly revert and let you know.
- **Styling**: I just wrote custom CSS. I didn't want to rely on Bootstrap or Tailwind this time around, so everything in `style.css` is handwritten to give it a nice, clean dark mode vibe.

Thanks again for the opportunity, and I hope you like the solution! Let me know if you run into any issues.
