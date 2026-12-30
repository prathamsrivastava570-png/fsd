# Assignment Deadline Tracker

A web app where students track their assignments by due date. The server works out how many days are left and labels each assignment as **overdue**, **due soon**, **on track**, or **done**. Teachers get a read-only view of all students' progress.
# Assignment Deadline Tracker

**Built by Pratham Srivastava** (CSE-DS, Section A, Roll No. 2500321540129)
## Features

- Register and log in (passwords hashed with bcrypt, sessions via JWT)
- Add, edit, delete and mark assignments as done (with undo on delete)
- Urgency colours: red = overdue, amber = due in 2 days or less, green = on track, grey = done
- Filters, search, sorting, and a 14-day timeline
- Teacher role (sign up with a secret teacher code) to view all students
- Students can only see their own assignments; teacher routes return 403 to students

## Tech stack

- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose (MongoDB Atlas)
- **Auth:** bcryptjs, jsonwebtoken
- **Frontend:** plain HTML, CSS and JavaScript (served from `public/`)

## Project structure

```
deadline-tracker/
├── models/
│   ├── Assignment.js    # Assignment schema (linked to a user)
│   └── User.js          # User schema (name, email, hashed password, role)
├── public/
│   └── index.html       # Single-page frontend
├── server.js            # Express routes, auth middleware, urgency logic
├── package.json
├── .env.example         # Template for environment variables
└── .gitignore
```

## Getting started

### 1. Prerequisites
- Node.js (LTS recommended)
- A free MongoDB Atlas cluster (or a local MongoDB)

### 2. Install
```bash
git clone https://github.com/<your-username>/deadline-assignment-tracker.git
cd deadline-assignment-tracker
npm install
```

### 3. Configure environment
Copy the template and fill in your values:
```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random text used to sign login tokens |
| `TEACHER_CODE` | Secret code required to sign up as a teacher |

### 4. Run
```bash
npm start
```
Wait for `MongoDB connected`, then open http://localhost:3000.

## API

| Method | Route | Who | Description |
|---|---|---|---|
| POST | `/register` | Public | Create a student (or teacher with `teacherCode`) |
| POST | `/login` | Public | Returns a JWT token and role |
| GET | `/assignments` | Logged in | Own assignments, nearest due date first (`?urgency=overdue` filters) |
| POST | `/assignments` | Logged in | Add an assignment |
| PUT | `/assignments/:id` | Logged in | Edit, or mark done with `{ "status": "done" }` |
| DELETE | `/assignments/:id` | Logged in | Delete own assignment |
| GET | `/teacher/students` | Teacher only | All students with progress counts |
| GET | `/teacher/students/:id/assignments` | Teacher only | One student's assignments (read-only) |

Authenticated routes expect the header `Authorization: Bearer <token>`.

## How urgency works

`getUrgency()` in `server.js` compares the due date with today:
- `done` if the assignment is marked done
- `overdue` if the due date has passed
- `due-soon` if 2 days or fewer are left
- `on-track` otherwise

## Security notes

- Passwords are never stored in plain text (bcrypt hash).
- Every assignment query filters by the logged-in user's ID.
- Role checks happen on the server (`teacherOnly` middleware), not in the browser.
- Secrets live in `.env`, which is git-ignored.

## Known limitations

- Assignments are entered manually.
- No reminder emails or notifications yet.
- Runs locally; not deployed.

## License

MIT

## Features

- Register and log in (passwords hashed with bcrypt, sessions via JWT)
- Add, edit, delete and mark assignments as done (with undo on delete)
- Urgency colours: red = overdue, amber = due in 2 days or less, green = on track, grey = done
- Filters, search, sorting, and a 14-day timeline
- Teacher role (sign up with a secret teacher code) to view all students
- Students can only see their own assignments; teacher routes return 403 to students

## Tech stack

- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose (MongoDB Atlas)
- **Auth:** bcryptjs, jsonwebtoken
- **Frontend:** plain HTML, CSS and JavaScript (served from `public/`)

## Project structure

```
deadline-tracker/
├── models/
│   ├── Assignment.js    # Assignment schema (linked to a user)
│   └── User.js          # User schema (name, email, hashed password, role)
├── public/
│   └── index.html       # Single-page frontend
├── server.js            # Express routes, auth middleware, urgency logic
├── package.json
├── .env.example         # Template for environment variables
└── .gitignore
```

## Getting started

### 1. Prerequisites
- Node.js (LTS recommended)
- A free MongoDB Atlas cluster (or a local MongoDB)

### 2. Install
```bash
git clone https://github.com/<your-username>/deadline-assignment-tracker.git
cd deadline-assignment-tracker
npm install
```

### 3. Configure environment
Copy the template and fill in your values:
```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random text used to sign login tokens |
| `TEACHER_CODE` | Secret code required to sign up as a teacher |

### 4. Run
```bash
npm start
```
Wait for `MongoDB connected`, then open http://localhost:3000.

## API

| Method | Route | Who | Description |
|---|---|---|---|
| POST | `/register` | Public | Create a student (or teacher with `teacherCode`) |
| POST | `/login` | Public | Returns a JWT token and role |
| GET | `/assignments` | Logged in | Own assignments, nearest due date first (`?urgency=overdue` filters) |
| POST | `/assignments` | Logged in | Add an assignment |
| PUT | `/assignments/:id` | Logged in | Edit, or mark done with `{ "status": "done" }` |
| DELETE | `/assignments/:id` | Logged in | Delete own assignment |
| GET | `/teacher/students` | Teacher only | All students with progress counts |
| GET | `/teacher/students/:id/assignments` | Teacher only | One student's assignments (read-only) |

Authenticated routes expect the header `Authorization: Bearer <token>`.

## How urgency works

`getUrgency()` in `server.js` compares the due date with today:
- `done` if the assignment is marked done
- `overdue` if the due date has passed
- `due-soon` if 2 days or fewer are left
- `on-track` otherwise

## Security notes

- Passwords are never stored in plain text (bcrypt hash).
- Every assignment query filters by the logged-in user's ID.
- Role checks happen on the server (`teacherOnly` middleware), not in the browser.
- Secrets live in `.env`, which is git-ignored.

## Known limitations

- Assignments are entered manually.
- No reminder emails or notifications yet.
- Runs locally; not deployed.

## License

MIT
## Author

**Pratham Srivastava**
Department of CSE (Data Science), ABES Engineering College
Roll No.: 2500321540129
GitHub: [@prathamsrivastava570-png](https://github.com/prathamsrivastava570-png)