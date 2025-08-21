# Securin Recipe Data Collection and API Development

This project is a full-stack application that parses recipe data from a JSON file, stores it in a MongoDB database, exposes it via a RESTful API, and displays it with a React frontend.

## Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** MongoDB
* **Frontend:** React, Vite, Material-UI, Tailwind CSS, Axios

## Setup Instructions

### Prerequisites

Before you begin, ensure you have the following installed:

* [Node.js](https://nodejs.org/) (which includes npm)
* [MongoDB Community Server](https://www.mongodb.com/try/download/community)

### Step 1: Database Setup

1.  Make sure your local MongoDB server is running.
2.  From the project's root directory, run the following command to parse the JSON file and insert the data into the database:
    ```bash
    node seedDatabase.js
    ```
3.  This will create a new database named `recipes_db` and a collection named `recipes` with the provided data.

### Step 2: Run the Backend API

1.  Install the backend dependencies:
    ```bash
    npm install
    ```
2.  Start the backend server:
    ```bash
    node server.js
    ```
3.  The API will be available at `http://localhost:3000`.

### Step 3: Run the Frontend Application

1.  Navigate into the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install the frontend dependencies:
    ```bash
    npm install
    ```
3.  Start the React development server:
    ```bash
    npm run dev
    ```
4.  The application will open in your browser, typically at `http://localhost:5173`.

## API Endpoints for Testing

You can test the following API endpoints using a browser, Postman, or cURL.

* **Get All Recipes (Paginated & Sorted)**
    ```
    GET http://localhost:3000/api/recipes?page=1&limit=15
    ```

* **Search Recipes**
    ```
    GET http://localhost:3000/api/recipes/search?title=pie&rating=4.5
    ```