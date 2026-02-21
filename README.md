# TinkHer
* Team Name : Clover
* Team Members : Thanha P. A.
               Gauri Santosh Nair
# AuraMap 🗺️✨

AuraMap is a real-time emotional heatmap for the Sahrdaya College of Engineering and Technology campus. It allows students to anonymously share their mood and see a live visualization of the campus "vibe," zone by zone.

## Tech Stack

**Frontend:**
*   **Framework:** React 19
*   **Bundler:** Vite
*   **Styling:** Tailwind CSS
*   **Mapping:** Leaflet & React-Leaflet
*   **HTTP Client:** Axios

**Backend:**
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Database:** MongoDB (with Mongoose)
*   **AI:** Groq SDK for AI-powered features

**Deployment:**
*   **Platform:** Vercel (Frontend + Serverless Backend)
*   **Database Hosting:** MongoDB Atlas

## Features

*   **Real-time Mood Map:** View an interactive map of the campus with color-coded zones representing the current mood (Vibing, Happy, Neutral, Stressed, Sad).
*   **Anonymous Reporting:** Anonymously submit your current mood and location (zone) to update the map.
*   **AI-Powered Insights (Groq):**
    *   **Zone Roasts:** Get a humorous "roast" of a campus zone based on its current mood.
    *   **Vibe Summary:** Get an AI-generated summary of the overall campus atmosphere.
    *   **AI Therapist:** Chat with an AI therapist for a supportive conversation.
*   **Gamification & Leaderboards:** Earn points for reporting your mood, climb the leaderboard, and participate in daily challenges.
*   **Campus Gossip & Confessions:** Read an anonymous, real-time ticker of campus gossip and submit your own confessions.

## Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/GauriNair77/TinkHer.git
    cd TinkHer/AuraMap
    ```

2.  **Install backend dependencies:**
    ```bash
    cd backend
    npm install
    ```

3.  **Install frontend dependencies:**
    ```bash
    cd ../frontend
    npm install
    ```

4.  **Set up environment variables:**
    *   Create a `.env` file in the `AuraMap/backend` directory. See `.env.example` for required variables (`MONGODB_URI`, `GROQ_API_KEY`).
    *   Create a `.env` file in the `AuraMap/frontend` directory. See `.env.example` for required variables (`VITE_MAPBOX_TOKEN`, `VITE_API_URL`).

## Run Commands

1.  **Run the backend server:**
    ```bash
    # From the AuraMap/backend directory
    npm run dev
    ```
    The backend will be running on `http://localhost:5000`.

2.  **Run the frontend development server:**
    ```bash
    # From the AuraMap/frontend directory
    npm run dev
    ```
    The frontend will be accessible at `http://localhost:5173`.

## Screenshots


1.  <img width="1919" height="868" alt="image" src="https://github.com/user-attachments/assets/7341ba63-bc63-4883-b817-7fc9ec0407c9" />


2.  <img width="1919" height="871" alt="image" src="https://github.com/user-attachments/assets/ade44046-7288-4ff5-bf59-0258a21da91f" />


3.  <img width="1919" height="872" alt="image" src="https://github.com/user-attachments/assets/4e1c05fd-8102-49a9-8704-736193c660f0" />


4.  <img width="1919" height="876" alt="image" src="https://github.com/user-attachments/assets/154f6c6f-0174-46b4-869b-cdd6fb926a32" />


## Demo Video

https://drive.google.com/file/d/1r9YiOHcVfS8or16fT0y9OykYWMFTPnHi/view?usp=drive_link


## Architecture Diagram

The project is deployed on Vercel, using serverless functions for the backend API and static hosting for the React frontend.


## Website accessible at:
https://tink-her.vercel.app/
