# Let's Get Coffee [Visit Site](https://letsgetcoffee.onrender.com/)

A full-stack café discovery and review platform that allows users to discover cafés, share their experiences, and explore recommendations from fellow café lovers.

## Repository Structure

- Frontend: [client](./client)
- Backend: [server](./server)

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- SCSS

### Backend

- Node.js
- Express
- PostgreSQL
- Argon2
- Session-based authentication

### External APIs and Services

- Geoapify Places API
- Geoapify Geocoding API
- Cloudinary

## Features

### Café Discovery

- Browse existing café listings.
- Search for cafés by name or city.
- Discover cafés in different cities using Geoapify's Places and Geocoding APIs.
- Add new cafés when logged in.
- View individual café pages, including location information and user reviews.
- Explore a curated selection of personal favourite cafés on the homepage.

### User Authentication

- Register, log in, and log out using an email address and password.
- Hash passwords using Argon2.
- Maintain authenticated sessions using PostgreSQL-backed session storage.
- Restrict café additions and review submissions to authenticated users.

### Café Reviews

- Publish written reviews and rate cafés from 1–10 in increments of 0.5.
- Record the date of a café visit and display the review publication date.
- Display the username of each review author.
- Automatically refresh the review list after publishing a review.
- Expand or collapse the review submission form using the Share Review button.

### Photo Uploads

- Upload up to two optional photos per review using Cloudinary.
- Accept JPEG, PNG, and WebP images with a maximum size of 5 MB per photo.
- Display uploaded photos alongside reviews.
- Handle cases where a review is published successfully but its photo upload fails.

### Responsive Design

- Implement responsive layouts using SCSS and reusable breakpoint mixins.
- Display reviews in a masonry-style layout that accommodates varying review lengths and photo counts.
- Provide loading, error, empty, and success states throughout core user workflows.

## Prerequisites

Before installing, ensure you have:

- Node.js and npm
- PostgreSQL running locally or remotely
- A PostgreSQL database created for the application
- A Geoapify account and API key
- A Cloudinary account and API credentials

## Backend Setup (server)

### Install Dependencies

From the repository root:

```bash
cd server
npm install
```

### Create the Database

Create a PostgreSQL database using a PostgreSQL client, such as psql or pgAdmin. For example:

```sql
CREATE DATABASE lets_get_coffee;
```

Use the database name that matches your local configuration.

### Configure Environment Variables

Create a `.env` file in the `server` directory. Configure the values required by the backend for:

- PostgreSQL connection
- Session secret
- Geoapify API key
- Cloudinary credentials

Use the environment variable names expected by the server configuration. Do not commit credentials or `.env` files to GitHub.

### Initialize the Database

Apply the project's database schema using its database setup files or migrations before starting the backend.

### Start the Server

Run the backend startup script defined in `server/package.json`. Use `npm run` to view available scripts if needed.

The frontend currently expects the local backend at `http://localhost:3000`.

## Frontend Setup (client)

### Install Dependencies

From the repository root:

```bash
cd client
npm install
```

### Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite (typically `http://localhost:5173`). Keep the backend running in a separate terminal.

## Testing

The application has been tested manually through API requests and browser-based interaction to verify core functionality and error handling.

### Backend Testing (API Requests)

Key activities included:

- Testing café retrieval and location-based search across multiple cities.
- Checking duplicate café handling.
- Verifying authentication and protected operations.
- Testing valid and invalid review submissions, including rating validation.
- Checking review retrieval and review photo uploads.
- Testing review updates through the backend API.

Example endpoints:

- `GET /api/cafes`
- `GET /api/cafes/:id`
- `GET /api/cafes/:id/reviews`
- `POST /api/reviews`
- `POST /api/reviews/:id/photos`
- `PATCH /api/reviews/:id`
- `POST /api/auth/logout`

Review submission example (requires an authenticated session):

```json
{
  "cafeId": 1,
  "rating": 8.5,
  "content": "Great coffee and a welcoming atmosphere!",
  "visitedAt": "2026-12-01"
}
```

### Frontend Testing (Manual Testing)

What was tested:

- Café search by name and city.
- Navigation between the homepage and café detail pages.
- Loading and error states when the backend is unavailable.
- Opening and closing the review submission form.
- Publishing reviews and refreshing the review list.
- Displaying review photos and responsive review cards.

To check the frontend production build:

```bash
cd client
npm run build
```

## Approach

Let's Get Coffee was inspired by my lengthy list of favourite cafés in my Notes app and my desire to share my love for cafés with others. To me, it's not just about the coffee, but the experience. I wanted to create a platform that encourages people to explore cafés in their communities and connect through shared experiences.

The project was also built to strengthen my understanding of full-stack software engineering, particularly frontend development, RESTful API design, relational databases, authentication, third-party API integrations, and error handling.

Key elements of the approach:

### Modular Architecture

The application separates the React frontend and Express backend into dedicated directories. The frontend uses modular components, including café cards, review cards, search, and review submission forms, to keep the code organized and maintainable.

### RESTful API Design

The backend provides RESTful endpoints for retrieving café information, managing user authentication, publishing reviews, and uploading review photos.

### Relational Data Handling

PostgreSQL stores users, cafés, reviews, review photos, and sessions. Relational data models associate reviews with their authors and cafés, and uploaded photos with their corresponding reviews.

### Authentication and Validation

Argon2 is used for password hashing, and PostgreSQL-backed sessions maintain authentication. Protected operations require authentication, while validation and error handling help prevent invalid submissions.

### Third-Party API Integration

Geoapify supports location-based café discovery through geocoding and place searches. Cloudinary handles the storage and delivery of uploaded review photos.

### User Experience

The interface follows a warm, coffee-diary-inspired aesthetic with reusable SCSS styles, responsive layouts, and masonry-style review cards. Loading, error, and success messages provide feedback throughout core user interactions.

## Limitations & Tradeoffs

### Limited Review Management

- Review editing is supported by the backend but is not yet available through the user interface.

### Limited Search and Filtering

- Users can search by café name or city.
- Advanced filtering and sorting are not yet implemented.

### Limited User Profile Features

- Expanded public profiles and user review history are planned for a future release.

### Review Photo Uploads

- Each review is limited to two photos, with a maximum size of 5 MB per photo.
- Reviews and photo uploads are separate requests, so a review may be published even if its photo upload fails.

### Production Readiness

- The application is currently in development and configured for local use.
- Production deployment, environment configuration, and additional end-to-end testing remain future priorities.

