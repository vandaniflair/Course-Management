# CourseHub -- Online Course Management Platform

CourseHub is an online video-course platform with a student-facing
course experience and a separate admin area for managing courses and
lessons.

## Technology Stack

### Frontend

The frontend uses React and TypeScript with Vite.

  Package                           Purpose
  --------------------------------- --------------------------------------
  React / React DOM                 User interface
  TypeScript                        Static typing
  Vite                              Development server and build tooling
  React Router / React Router DOM   Client-side routing
  lucide-react                      Icons
  recharts                          Charts and data visualisation
  react-toastify                    Toast notifications

Frontend package versions are managed by `frontend/package-lock.json`
(or the lockfile supplied with the project).

### Backend

The backend uses Node.js, Express, TypeScript and PostgreSQL.

  Package            Purpose
  ------------------ --------------------------------------
  express            HTTP API server
  pg                 PostgreSQL connection
  bcrypt             Password hashing
  jsonwebtoken       JWT authentication
  dotenv             Environment variables
  cors               Cross-origin requests
  multer             Video file uploads
  typescript / tsx   TypeScript development and execution

### Database and development environment

-   PostgreSQL -- relational database
-   Docker and Docker Compose -- optional, repeatable local environment

## Main Features

### Student area

-   Student registration and login.
-   Browse available courses.
-   View course details.
-   Access course lessons after authentication.
-   Watch published lessons hosted as uploaded files, YouTube videos or
    Vimeo videos.

### Admin area

-   Separate admin dashboard and layout.
-   Admin-only access enforced by the backend.
-   Create, view, update and delete courses.
-   Create, view, update and delete video lessons.
-   Upload video files or add YouTube/Vimeo video links.
-   Set lesson order, draft/published status and free-preview flag.

> **Current scope:** Course browsing, course administration, video
> administration and authenticated lesson access are included in the
> project work so far. A complete enrollment/payment workflow and
> student progress tracking are not yet implemented.

## Project Structure

The exact file organisation may vary as the project develops. The main
areas are:

``` text
course-management/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── types/
│   │   └── ...
│   ├── package.json
│   └── Dockerfile
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.ts
│   ├── uploads/
│   │   └── videos/
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Requirements

For running without Docker:

-   Node.js (use a version compatible with the installed Vite and
    backend dependencies).
-   npm.
-   PostgreSQL.

For running with Docker:

-   Docker Desktop or Docker Engine.
-   Docker Compose.

## Local Setup (without Docker)

### 1. Clone or copy the project

``` bash
git clone <your-repository-url>
cd course-management
```

If you received the project as an archive, extract it and open the
project root in your terminal.

### 2. Configure PostgreSQL

Create a PostgreSQL database:

``` sql
CREATE DATABASE course_management;
```

Connect to the `course_management` database and create the tables.

#### Users table

``` sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Courses table

``` sql
CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    category VARCHAR(100) NOT NULL,
    image VARCHAR(500),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Videos table

``` sql
CREATE TABLE IF NOT EXISTS videos (
    id SERIAL PRIMARY KEY,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    video_type VARCHAR(20) NOT NULL
        CHECK (video_type IN ('upload', 'youtube', 'vimeo')),
    video_url VARCHAR(1000) NOT NULL,
    duration VARCHAR(10),
    lesson_order INTEGER NOT NULL DEFAULT 1,
    thumbnail_url VARCHAR(1000),
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published')),
    is_free_preview BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_videos_course_id
    ON videos(course_id);

CREATE INDEX IF NOT EXISTS idx_videos_status
    ON videos(status);

CREATE INDEX IF NOT EXISTS idx_videos_lesson_order
    ON videos(course_id, lesson_order);
```

If these tables already exist, do not run the `CREATE TABLE` statements
again unless you have checked the current schema.

### 3. Configure the backend

Create `backend/.env`:

``` env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=course_management
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
JWT_SECRET=replace_with_a_long_random_secret
```

Replace the database password and JWT secret with your own values. Do
not commit `.env` files or real secrets to source control.

Install backend dependencies and start the development server:

``` bash
cd backend
npm install
npm run dev
```

The backend API should be available at:

``` text
http://localhost:5000
```

### 4. Configure the frontend

Create `frontend/.env`:

``` env
VITE_API_URL=http://localhost:5000/api
```

Install frontend dependencies and start Vite:

``` bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

``` text
http://localhost:5173
```

## API Overview

The following routes are part of the current API design/implementation.

  --------------------------------------------------------------------------------------------
  Method            Endpoint                               Access            Purpose
  ----------------- -------------------------------------- ----------------- -----------------
  POST              `/api/auth/register`                   Public            Register a
                                                                             student

  POST              `/api/auth/login`                      Public            Log in

  GET               `/api/courses`                         Public            List courses

  GET               `/api/courses/:id`                     Public            Get course
                                                                             details

  GET               `/api/courses/:id/videos`              Authenticated     Get published
                                                                             lessons for a
                                                                             course

  GET               `/api/videos/file/:filename`           Authenticated     Stream an
                                                                             uploaded lesson
                                                                             file

  GET               `/api/admin/courses`                   Admin             List courses

  GET               `/api/admin/courses/:id`               Admin             Get a course

  POST              `/api/admin/courses`                   Admin             Create a course

  PUT               `/api/admin/courses/:id`               Admin             Update a course

  DELETE            `/api/admin/courses/:id`               Admin             Delete a course

  GET               `/api/admin/videos`                    Admin             List videos

  GET               `/api/admin/videos/course/:courseId`   Admin             List videos for a
                                                                             course

  POST              `/api/admin/videos`                    Admin             Create a video
                                                                             lesson

  PUT               `/api/admin/videos/:id`                Admin             Update a video
                                                                             lesson

  DELETE            `/api/admin/videos/:id`                Admin             Delete a video
                                                                             lesson
  --------------------------------------------------------------------------------------------

All admin routes require a valid JWT and an admin role. Student lesson
routes require authentication. Confirm the route files in your current
backend before relying on this table as a complete API specification.

## Running with Docker

The project can also be run using Docker Compose from the project root:

``` bash
docker compose up --build
```

Typical local addresses:

-   Frontend: `http://localhost:5173`
-   Backend: `http://localhost:5000`
-   PostgreSQL: `localhost:5432`

To stop the containers:

``` bash
docker compose down
```

To view running containers:

``` bash
docker compose ps
```

To view backend logs:

``` bash
docker compose logs -f backend
```

The Docker Compose configuration should use `DB_HOST=db` for the backend
because the database service is named `db` on the Docker network. Keep
the PostgreSQL password in `backend/.env` consistent with
`POSTGRES_PASSWORD` in `docker-compose.yml`.

The Compose setup described for development stores PostgreSQL data in a
named Docker volume and mounts `backend/uploads/videos` from the project
directory. Keep a backup of both the database and uploaded video files.

## Moving the Project to Another Computer

1.  Back up the PostgreSQL database on the original computer:

    ``` bash
    pg_dump -h localhost -p 5432 -U postgres -d course_management -f coursehub.sql
    ```

2.  Copy the project folder, the SQL backup (`coursehub.sql`) and the
    `backend/uploads/videos/` directory to the new computer.

3.  Install Docker Desktop or Docker Engine with Docker Compose on the
    new computer.

4.  Configure the environment variables and database password.

5.  Start the services:

    ``` bash
    docker compose up --build -d
    ```

6.  Restore the database backup:

    ``` bash
    docker compose exec -T db psql -U postgres -d course_management < coursehub.sql
    ```

Do not run `docker compose down -v` if you need to keep the PostgreSQL
volume; the `-v` option removes named volumes.

## Security Notes

-   Public registration should always create a `student` account. Do not
    allow a public request to assign itself the `admin` role.
-   Keep JWT secrets and database credentials private.
-   Protect admin APIs on the backend with authentication and role
    checks; frontend route guards alone are not sufficient.
-   Do not expose uploaded lesson files through a public static uploads
    directory if they are intended to require login.
-   Validate uploaded file type and size on the server.
-   For production video delivery, implement authenticated HTTP Range
    streaming or an appropriately secured short-lived playback
    mechanism. A basic whole-file download approach is not ideal for
    large video files.
-   Use HTTPS in production and configure CORS for the actual frontend
    origin.

## Notes for Developers

-   Install dependencies separately in `frontend/` and `backend/`.
-   Keep each `package-lock.json` with its corresponding `package.json`.
-   Do not copy `node_modules/` or generated `dist/` folders when moving
    the source project to another computer; reinstall/build there.
-   Back up the PostgreSQL database and uploaded videos independently.
-   Update this README when routes, environment variables, database
    tables or setup commands change.
