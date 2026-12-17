# Let's Get Coffee | [Visit Site](https://letsgetcoffee.onrender.com/)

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
- TypeScript
- Express
- PostgreSQL
- Argon2
- Express Session
- Helmet
- Express Rate Limit
- Multer

### External APIs and Services

- Geoapify Places API
- Geoapify Geocoding API
- Cloudinary

### Deployment

- Render — Frontend and backend hosting
- Neon — Cloud-hosted PostgreSQL database

## Features

### Café Discovery

- Browse existing café listings.
- Search for cafés by name or city.
- Discover cafés internationally using Geoapify's Places and Geocoding APIs.
- Search for cafés within a 25 km radius of the specified city.
- Add new cafés when logged in.
- Manually add cafés that are unavailable through Geoapify.
- Check for existing café listings to reduce duplicate entries.
- View individual café pages, including location information and user reviews.
- Explore a curated selection of my personal favourite cafés on the homepage.

### User Authentication

- Register, log in, and log out using an email address and password.
- Hash passwords using Argon2.
- Maintain authenticated sessions using PostgreSQL-backed session storage.
- Restrict café additions and review submissions to authenticated users.
- Verify review ownership before allowing users to delete reviews.

### Café Reviews

- Publish written reviews and rate cafés from 1–10 in increments of 0.5.
- Record the date of a café visit and display the review publication date.
- Display the username of each review author.
- Automatically refresh the review list after publishing a review.
- Delete personal reviews without refreshing the page.
- Expand or collapse the review submission form using the Share Review button.

### Photo Uploads

- Upload up to two optional photos per review using Cloudinary.
- Accept JPEG, PNG, and WebP images with a maximum size of 5 MB per photo.
- Display uploaded photos alongside reviews.
- Clean up associated photo records and Cloudinary assets when deleting reviews.
- Handle cases where a review is published successfully but its photo upload fails.

### Responsive Design

- Implement responsive layouts across mobile, tablet, and desktop devices using SCSS and reusable breakpoint mixins.
- Display reviews in a masonry-style layout that accommodates varying review lengths and photo counts.
- Incorporate interactive hover effects throughout the application.
- Provide loading, error, empty, and success states throughout core user workflows.

### Performance Optimization

- Converted 11 homepage hero images from PNG to WebP, reducing their combined file size by approximately 85%, from 15.6 MB to 2.3 MB.
- Implemented concurrent image preloading using `Promise.all()` and `async/await`.
- Added a synchronized fade-in transition to create a smoother homepage loading experience while preserving individual image hover effects.
- Implemented debounced café searches and request cancellation to reduce unnecessary API requests and prevent outdated search results.

### Security

- Password hashing using Argon2.
- PostgreSQL-backed session management.
- Authentication and ownership verification for protected operations.
- Parameterized SQL queries.
- HTTP security headers using Helmet.
- Rate limiting for authentication and café search endpoints.
- Server-side input validation and file upload restrictions.
- Environment variables for sensitive credentials.

## Prerequisites

Before installing, ensure you have:

- Node.js and npm
- PostgreSQL running locally or remotely
- A PostgreSQL database created for the application
- A Geoapify account and API key
- A Cloudinary account and API credentials

## Installation

Clone the repository:

```bash
git clone https://github.com/zuyaabro/lets-get-coffee.git
cd lets-get-coffee
```

## Backend Setup (server)

### Install Dependencies

From the repository root:

```bash
cd server
npm install
```

### Create the Database

Create a PostgreSQL database using a PostgreSQL client, such as psql or pgAdmin.

```sql
CREATE DATABASE coffee_blog;
```

### Configure Environment Variables

Create a `.env` file in the `server` directory using the provided template:

```bash
cp .env.example .env
```

The following environment variables are required for the corresponding features and environments:

```env
SESSION_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
GEOAPIFY_API_KEY=

DB_HOST=localhost
DB_PORT=5433
DB_NAME=coffee_blog
DB_USER=
DB_PASSWORD=

CLIENT_URL=http://localhost:5173
PORT=3000
NODE_ENV=development

DATABASE_URL=
```

| Variable              | Description                         |
| --------------------- | ----------------------------------- |
| SESSION_SECRET        | Secret used to sign session cookies |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name               |
| CLOUDINARY_API_KEY    | Cloudinary API key                  |
| CLOUDINARY_API_SECRET | Cloudinary API secret               |
| GEOAPIFY_API_KEY      | Geoapify API key                    |
| DB_HOST               | PostgreSQL hostname                 |
| DB_PORT               | PostgreSQL port                     |
| DB_NAME               | PostgreSQL database name            |
| DB_USER               | PostgreSQL username                 |
| DB_PASSWORD           | PostgreSQL password, if required    |
| CLIENT_URL            | Frontend URL                        |
| PORT                  | Backend server port                 |
| NODE_ENV              | Application environment             |
| DATABASE_URL          | Remote PostgreSQL connection string |

For local development, configure the individual PostgreSQL connection variables.

For production, configure `DATABASE_URL` using the connection string provided by your database hosting service.

Note: PostgreSQL uses port 5432 by default. This project's local configuration uses port 5433, which can be adjusted to match your environment.

Do not commit `.env` files or sensitive credentials to GitHub.

### Initialize the Database

From the `server` directory, apply the database schema:

```bash
psql -h localhost -p 5433 -U YOUR_DB_USER -d coffee_blog \
  -v ON_ERROR_STOP=1 \
  -f database/schema.sql
```

Replace `YOUR_DB_USER` with your PostgreSQL username and adjust the port if necessary.

The database schema includes the following tables:

- users
- cafes
- reviews
- review_photos
- session

### Start the Development Server

```bash
npm run dev
```

The backend runs locally at:

```text
http://localhost:3000
```

### Build and Start the Production Server

```bash
npm run build
npm start
```

When running in production mode locally, build the frontend first so that Express can serve the generated frontend files.

## Frontend Setup (client)

### Install Dependencies

From the repository root:

```bash
cd client
npm install
```

### Configure Environment Variables

Create a `.env` file in the `client` directory using the provided template:

```bash
cp .env.example .env
```

Configure the backend API URL:

```env
VITE_API_URL=http://localhost:3000
```

### Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite, typically:

```text
http://localhost:5173
```

Keep the backend running in a separate terminal.

## Deployment

The application is deployed using Render, with a cloud-hosted PostgreSQL database managed by Neon.

The production frontend is built using Vite and served through the Express backend, allowing the frontend and backend to operate under the same domain.

Production configuration includes:

- Environment-specific API configuration
- Cloud-hosted PostgreSQL database
- Session-based authentication over HTTPS
- Environment variable management
- Automated deployment through GitHub integration

Live application: [Let's Get Coffee](https://letsgetcoffee.onrender.com/)

## Testing

The application has been tested manually through API requests and browser-based interactions to verify core functionality and error handling.

### Backend Testing (API Requests)

Backend testing was conducted using curl and PostgreSQL queries.

Key activities included:

- Testing café retrieval and location-based search across multiple cities.
- Testing manual café additions and duplicate café handling.
- Verifying user authentication and protected operations.
- Testing valid and invalid review submissions, including rating validation.
- Checking review retrieval and review photo uploads.
- Testing review updates through the backend API.
- Testing review deletion and authentication requirements.
- Checking database relationships and associated photo deletion.
- Verifying HTTP response codes and error messages.
- Verifying production café search behaviour.

Example endpoints:

| Method | Endpoint                  | Description                     |
| ------ | ------------------------- | ------------------------------- |
| GET    | `/api/cafes`              | Retrieve all cafés              |
| GET    | `/api/cafes/search`       | Search for cafés using Geoapify |
| GET    | `/api/cafes/:id`          | Retrieve an individual café     |
| POST   | `/api/cafes`              | Add a café from Geoapify        |
| POST   | `/api/cafes/manual`       | Manually add a café             |
| GET    | `/api/cafes/:id/reviews`  | Retrieve reviews for a café     |
| POST   | `/api/reviews`            | Publish a review                |
| POST   | `/api/reviews/:id/photos` | Upload review photos            |
| PATCH  | `/api/reviews/:id`        | Update a review                 |
| DELETE | `/api/reviews/:id`        | Delete a review                 |
| POST   | `/api/auth/signup`        | Register a user                 |
| POST   | `/api/auth/login`         | Authenticate a user             |
| POST   | `/api/auth/logout`        | End a user session              |
| GET    | `/api/auth/me`            | Retrieve authentication status  |

Example café search request:

```bash
curl -i "http://localhost:3000/api/cafes/search?q=Starbucks&city=Toronto"
```

Example review submission body (requires an authenticated session):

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
- Adding cafés through Geoapify and manual entry.
- Authentication and conditional rendering.
- Opening and closing the review submission form.
- Publishing and deleting personal reviews.
- Displaying review photos.
- Responsive layouts at different screen sizes.
- Homepage image loading under network throttling.
- Core functionality in the deployed production environment.

To check the frontend production build, run from the repository root:

```bash
cd client
npm run build
```

To check the backend production build, run from the repository root:

```bash
cd server
npm run build
```

## Approach

Let's Get Coffee was inspired by my lengthy list of favourite cafés in my Notes app and my desire to share my love for cafés with others. To me, it's not just about the coffee, but the experience. I wanted to create a platform that encourages people to explore cafés in their communities and connect through shared experiences.

The project was also built to strengthen my understanding of full-stack software engineering, particularly frontend development, RESTful API design, relational databases, authentication, third-party API integrations, performance optimization, deployment, and error handling.

Key elements of the approach:

### Modular Architecture

The application separates the React frontend and Express backend into dedicated directories. The frontend uses modular components, including café cards, review cards, search, and review submission forms, to keep the code organized and maintainable.

### RESTful API Design

The backend provides RESTful endpoints for retrieving and adding cafés, managing user authentication, publishing and deleting reviews, and uploading review photos.

### Relational Data Handling

PostgreSQL stores users, cafés, reviews, review photos, and sessions. Relational data models associate reviews with their authors and cafés, and uploaded photos with their corresponding reviews.

Foreign key relationships and database constraints help maintain data integrity.

### Authentication and Security

Argon2 is used for password hashing, and PostgreSQL-backed sessions maintain authentication. Protected operations require authentication and, where applicable, ownership verification.

Input validation, parameterized SQL queries, rate limiting, and HTTP security headers provide additional layers of protection.

### Third-Party API Integration

Geoapify supports location-based café discovery through geocoding and place searches. Cloudinary handles the storage and delivery of uploaded review photos.

A manual café submission feature was introduced to accommodate cafés that are missing from Geoapify's database.

### Performance Optimization

The homepage contains a collage of individually positioned images. Initially, these images were large PNG files that loaded at different times, resulting in a disjointed loading experience.

Converting these images to WebP reduced their combined file size by approximately 85%.

| Metric              | Before  | After  |
| ------------------- | ------- | ------ |
| Image format        | PNG     | WebP   |
| Combined file size  | 15.6 MB | 2.3 MB |
| File size reduction | —       | 85%    |

Concurrent image preloading using `Promise.all()` and `async/await`, along with a synchronized fade-in transition, was also implemented to create a smoother loading experience.

### Production Deployment and Debugging

Deploying the application introduced additional challenges involving environment configuration, database migration, session management, and differences between local and production environments.

One challenge involved Geoapify prioritizing locations based on the production server's IP address. Searching for Toronto returned Toronto, Iowa instead of Toronto, Ontario.

To identify the issue, I added diagnostic logs, inspected API responses, and compared local and production behaviour.

This was resolved by disabling automatic country-based prioritization in geocoding requests while preserving international search functionality.

### User Experience

The interface follows a warm, coffee-diary-inspired aesthetic with reusable SCSS styles, responsive layouts, interactive imagery, and masonry-style review cards.

Loading, error, and success messages provide feedback throughout core user interactions.

## Limitations & Tradeoffs

### Limited Review Management

- Review editing is supported by the backend but is not yet available through the user interface.

### Limited Search and Filtering

- Advanced filtering and sorting are not yet implemented.
- Café searches can be affected by accented characters.
- Ambiguous city names may return unintended locations.
- Geoapify may not contain every café or recently opened location.

### Limited User Profile Features

- Dedicated public profile pages and user review histories are planned for a future release.

### Review Photo Uploads

- Each review is limited to two photos, with a maximum size of 5 MB per photo.
- Reviews and photo uploads are separate requests, so a review may be published even if its photo upload fails.

### Hosting Limitations

- The application uses free-tier hosting, which may result in longer initial loading times when the server has been inactive.

### Testing Limitations

- Testing is primarily manual.
- Automated unit, integration, and end-to-end tests are not yet implemented.

## Future Improvements

- [ ] Implement city autocomplete to allow users to select a specific city, province/state, and country.
- [ ] Implement accent-insensitive café searching.
- [ ] Make café cards consistent in height across the Explore Cafés page.
- [ ] Introduce dedicated user profile pages and personal review histories.
- [ ] Allow users to edit their published reviews through the interface.
- [ ] Introduce advanced café filtering and sorting.
- [ ] Implement automated frontend and backend testing.
