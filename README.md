## Secure Todo Web Application

Full‑stack MERN todo application with JWT authentication, role‑based access control (RBAC), and an admin dashboard.

### Features

- **Authentication**: Register (email, username, password) with bcrypt‑hashed passwords; login via email or username.
- **JWT & RBAC**: JWT contains user id and role (`user` or `admin`) and is required for all todo/admin routes.
- **Todos**: Create, view, edit, delete todos with title, description, due date, category (`Urgent` / `Non-Urgent`), and completed flag.
- **Access rules**:
  - **user**: can only manage their own todos.
  - **admin**: can view/edit/delete all todos and use admin APIs.
- **Admin dashboard**: View all users and all todos, promote/demote users.
- **Extras**: Filter todos by completion and category, search by title, loading states, and a Jest test for the auth register endpoint.

### Project Structure

- `server/` – Express + MongoDB backend
- `client/` – React + Vite + Tailwind frontend

---

## Backend (`server`)

### Tech

- **Express 5**, **Mongoose**, **bcryptjs**, **jsonwebtoken**
- **express-validator** for input validation
- **Jest + Supertest** for testing

### Environment Variables

Create `server/.env`:

```bash
MONGO_URI=mongodb://localhost:27017/secure-todo-app
MONGO_URI_TEST=mongodb://localhost:27017/secure-todo-app-test
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
```

### Install & Run

```bash
cd server
npm install
npm run dev    # starts nodemon on http://localhost:5000
```

### Main Endpoints

**Auth**

- `POST /api/auth/register`
  - Body: `{ email, username, password }`
  - Minimum password length: 8.
  - Returns: `{ token, user }` (role defaults to `"user"`).

- `POST /api/auth/login`
  - Body: `{ identifier, password }` where identifier = email or username.
  - Returns: `{ token, user }` with role in JWT payload.

**Todos** (all require `Authorization: Bearer <token>`)

- `GET /api/todos`
  - `user`: returns only their todos.
  - `admin`: returns all todos.
  - Optional query params:
    - `completed=true|false`
    - `category=Urgent|Non-Urgent`
    - `search=<title substring>`

- `POST /api/todos`
  - Body: `{ title, description?, dueDate?, category? }`
  - Links todo to authenticated user.

- `PUT /api/todos/:id`
  - `user`: can only update own todos.
  - `admin`: can update any todo.

- `DELETE /api/todos/:id`
  - Same access rules as update.

**Admin** (requires JWT with role `admin`)  

- `GET /api/admin/users` – list all users (without passwords).
- `PATCH /api/admin/users/:id/role` – body: `{ role: "user" | "admin" }`.
- `GET /api/admin/todos` – list all todos with user info populated.

### Testing

```bash
cd server
npm test
```

Runs Jest tests, including a sample test for `POST /api/auth/register`.

---

## Frontend (`client`)

### Tech

- **React 18**, **React Router**, **Axios**
- **Vite** + **TypeScript**
- **Tailwind CSS** for styling

### Environment Variables

Create `client/.env` (optional, defaults to localhost):

```bash
VITE_API_URL=http://localhost:5000
```

### Install & Run

```bash
cd client
npm install
npm run dev   # opens Vite dev server (default http://localhost:5173)
```

Make sure the backend (`server`) is running and CORS is enabled (it is, by default).

### Frontend Pages / Behavior

- **Login (`/login`)**
  - Login with email or username.
  - On success, stores JWT and user in `localStorage` and redirects to `/`.

- **Register (`/register`)**
  - Register with email, username, password (>= 8 characters).
  - Automatically logs in and redirects to `/`.

- **Todo Dashboard (`/`)**
  - Protected route: only available for authenticated users.
  - Create/edit todo with title, description, due date, category.
  - Toggle completed, delete todos.
  - Filter by category, completed state, and search by title.
  - `user` sees only own todos; `admin` sees according to API rules.

- **Admin Dashboard (`/admin`)**
  - Protected route: only visible and accessible for `admin` role.
  - **Users tab**: list all users, promote/demote between `user` and `admin`.
  - **Todos tab**: read‑only view of all todos with owner info.

### Auth Handling

- Auth context (`AuthContext`) wraps the app:
  - Stores `{ user, token }` in React state and `localStorage`.
  - Automatically attaches `Authorization: Bearer <token>` header using Axios.
  - `ProtectedRoute` components enforce login and role checks on client side.

---

## How to Run the Whole App

1. **Start MongoDB** locally or provide a MongoDB Atlas URI in `MONGO_URI`.
2. **Backend**:
   - `cd server`
   - `npm install`
   - `npm run dev`
3. **Frontend**:
   - `cd client`
   - `npm install`
   - `npm run dev`
4. Visit the frontend URL (usually `http://localhost:5173`), register a user, then login and start using the app.

You can manually promote a user to admin either via the `PATCH /api/admin/users/:id/role` endpoint (using a tool like Postman) or by seeding the database/user role directly, then manage roles via the admin dashboard.


