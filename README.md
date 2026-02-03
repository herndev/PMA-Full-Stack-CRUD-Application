# Contacts Manager — CRUD Application

A simple CRUD application for managing contacts, built with Node.js, Express, Google Firestore, and styled with Tailwind CSS.

## Features

- Create, read, update, and delete contacts
- Optimistic UI updates for a smooth, instant experience
- Client-side pagination (5 contacts per page)
- Input validation (name, email, and phone required)
- Responsive design with Tailwind CSS
- Light gradient background with wave SVG accents

## Project Structure

```
demo/
├── api/
│   ├── config/
│   │   └── firebase.js        # Firestore initialization
│   ├── routes/
│   │   └── contacts.js        # CRUD route handlers
│   └── server.js              # Express app entry point
├── frontend/
│   ├── index.html             # UI markup (Tailwind CSS)
│   └── app.js                 # Frontend logic (fetch, pagination)
├── serviceAccountKey.json     # Firebase service account credentials
├── setup.sh                   # Automated setup script
├── package.json
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- A Google Firebase project with Firestore enabled
- A Firebase service account key (JSON file)

## Setup

### Quick Setup (Recommended)

1. **Clone or download** this project.

2. **Download the Firebase service account key** from [Google Drive](https://drive.google.com/file/d/1GfF26_xD7ebpAI7CcgMrJZtMQfZxVm2O/view?usp=sharing) and place the JSON file in the project root.

3. **Run the setup script:**

   ```bash
   ./setup.sh
   ```

   The script will automatically detect your service account key, configure the app, and install dependencies.

4. **Start the server:**

   ```bash
   npm start
   ```

5. **Open the app** at [http://localhost:3000](http://localhost:3000).

### Manual Setup

1. **Clone or download** this project.

2. **Download the Firebase service account key** from [Google Drive](https://drive.google.com/file/d/1GfF26_xD7ebpAI7CcgMrJZtMQfZxVm2O/view?usp=sharing) and place the JSON file in the project root.

3. **Update the key file reference** in `api/config/firebase.js` to match your key filename.

4. **Install dependencies:**

   ```bash
   npm install
   ```

5. **Start the server:**

   ```bash
   npm start
   ```

6. **Open the app** at [http://localhost:3000](http://localhost:3000).

## API Endpoints

| Method   | Endpoint              | Description             |
|----------|-----------------------|-------------------------|
| `POST`   | `/api/contacts`       | Create a new contact    |
| `GET`    | `/api/contacts`       | Get all contacts        |
| `GET`    | `/api/contacts/:id`   | Get a single contact    |
| `PUT`    | `/api/contacts/:id`   | Update a contact        |
| `DELETE` | `/api/contacts/:id`   | Delete a contact        |

## Data Model

| Field     | Type   | Required |
|-----------|--------|----------|
| `name`    | string | Yes      |
| `email`   | string | Yes      |
| `phone`   | string | Yes      |
| `address` | string | No       |

## Tech Stack

- **Frontend:** HTML, vanilla JavaScript, [Tailwind CSS](https://tailwindcss.com/) (CDN)
- **Backend:** Node.js, Express.js
- **Database:** Google Cloud Firestore (via Firebase Admin SDK)
