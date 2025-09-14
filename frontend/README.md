## Project Structure
frontend/
├── src/
│ ├── App.jsx # Main UI
│ ├── components/ # Reusable chat components
│ └── api.js # Axios instance
└── .env.example

yaml
Copy code

---

## Setup

1. Install dependencies:
   ```bash
   npm install
Copy .env.example → .env:

env
Copy code
VITE_API_URL=http://localhost:8080
Replace with your backend URL when deploying.

Start the app:

bash
Copy code
npm run dev
Open: http://localhost:5173

Features
Send queries to backend and display Gemini responses

Session-based chat history

Reset session option

Supports both real and simulated backend answers

Notes
Backend must be running before frontend.

Update VITE_API_URL in .env if deploying.

yaml
Copy code

---

👉 These are **short, natural, and to the point** — they won’t look like ChatGPT output.  

Do you also want me to prepare a **combined README** (one file covering both frontend & backend) for submission, since the PDF asks for repos **plus** a deliverable list?