# Floop

Floop is a food-rescue platform designed to connect individuals, businesses and charities through a shared marketplace for surplus food. Its goal is to reduce avoidable food waste and make surplus food easier to discover and collect.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-52-000020?logo=expo)
![Status](https://img.shields.io/badge/status-in%20development-orange)

## Features

- Public introductory homepage and separate food marketplace.
- Browse available, unexpired listings without an account.
- Search by food name, provider or category; filter by category and sort by expiry.
- View food details, quantities, expiry dates and pickup windows.
- Register as an Individual, Business or Charity and sign in securely.
- Create, open/edit and delete your own listings from a protected dashboard.
- Upload JPG, JPEG or PNG images up to 2 MB.
- Change your display name and password through account settings.
- Permanently delete your account and its listings after password confirmation.
- Responsive web interface with a green and cream visual identity.

Reservations are currently a demonstration only. The mobile app uses sample content and is not connected to the live API.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Web | React 18, Vite 6, React Router, Lucide React, CSS |
| API | Node.js, Express 4 |
| Database | MongoDB, Mongoose 8 |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Mobile prototype | React Native 0.76, Expo SDK 52 |
| Development | npm workspaces, Nodemon, Concurrently |

## Project structure

```text
floop/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── data/food.js
│   │   │   ├── App.jsx
│   │   │   ├── main.jsx
│   │   │   └── styles.css
│   │   └── package.json
│   └── mobile/
│       ├── App.js
│       ├── app.json
│       └── package.json
├── server/
│   ├── controllers/foodController.js
│   ├── middleware/requireAuth.js
│   ├── models/
│   │   ├── Food.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── foodRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Getting started

### Prerequisites

- Git
- Node.js (a supported LTS release, such as Node.js 22) and npm
- A MongoDB Atlas cluster or MongoDB replica set (account updates and deletion use transactions)

### 1. Clone and install

Clone this repository using its GitHub HTTPS URL, then open a terminal in the cloned `floop` directory.

```bash
npm install
```

On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is restricted.

### 2. Configure the backend

Create `server/.env` using `server/.env.example` as a template.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_private_random_secret
CLIENT_URL=http://localhost:5173
```

Replace the placeholders with your own MongoDB connection string and a strong random secret. Generate a secret locally with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

For Atlas, create a database user with access to your application database and allow your development IP address in Network Access. Never commit the actual `.env` file.

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | Private MongoDB connection string (required) |
| `JWT_SECRET` | Private token signing secret (required) |
| `CLIENT_URL` | Allowed web origin (default http://localhost:5173) |

### 3. Run the web application

From the project root, open two terminals.

**Terminal 1 — API**

```bash
npm run dev:server
```

**Terminal 2 — Web**

```bash
npm run dev:web
```

Alternatively, run `npm run dev` to start both together.

- Web: http://localhost:5173
- API health check: http://localhost:5000/api/health

Keep both terminals running. The API health response should report a connected database.

### 4. Run the mobile prototype (optional)

The mobile package is separate from the root npm workspaces.

```bash
cd apps/mobile
npm install
npm start
```

Use a compatible Expo SDK 52 development environment or emulator. The mobile screen contains demonstration listings and statistics, not live data.

### Production build

From the root directory:

```bash
npm run build
```

This builds the web frontend. To deploy publicly, host the frontend and API, configure the backend secrets in the hosting environment, and replace the hardcoded localhost API URLs in `apps/web/src/App.jsx` with a configurable public API URL. Set `CLIENT_URL` to the deployed frontend origin.

## API reference

Base URL for local development: `http://localhost:5000/api`.

Protected endpoints require `Authorization: Bearer <token>`. JSON request bodies use `Content-Type: application/json`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | API and database status |
| POST | `/auth/register` | Public | Register an account |
| POST | `/auth/login` | Public | Sign in |
| GET | `/auth/me` | Authenticated | Get current account |
| PATCH | `/auth/name` | Authenticated | Change display name |
| PATCH | `/auth/password` | Authenticated | Change password |
| DELETE | `/auth/account` | Authenticated | Delete account and owned listings |
| GET | `/food` | Public | List available, unexpired food |
| GET | `/food/:id` | Public | View available food |
| GET | `/food/mine` | Authenticated | List your own food |
| POST | `/food` | Authenticated | Create food listing |
| PUT | `/food/:id` | Owner only | Update food listing |
| DELETE | `/food/:id` | Owner only | Delete food listing |

Registration accepts `name`, `email`, `password` and `role` (Individual, Business or Charity). Login accepts `email` and `password`. Name changes accept `name`; password changes accept `currentPassword` and `newPassword`; account deletion accepts `password`.

Listing creation and updates use `name`, `category`, `quantityAvailable`, `description`, `pickupStart`, `pickupEnd`, `expiresAt` and optional `imageUrl` (a base64 image data URL). Supported categories are Produce, Bakery, Fruit, Meals and Groceries.

## Security and privacy

- Passwords are hashed with bcrypt; JWTs expire after seven days.
- Protected routes verify the token and account; password changes invalidate earlier tokens.
- Listing updates and deletion enforce ownership on the server.
- Image uploads are checked for supported formats and size.
- Account deletion removes owned listings within a database transaction.
- Secrets belong in the backend environment, never in frontend code or Git history.

This is a development-stage project, not a security-audited production service. Before public deployment, add HTTPS, authentication rate limiting, stronger input validation and automated security tests. Review browser token storage and database access permissions.

## Roadmap

- [ ] Separate read-only and edit listing overlays
- [ ] Real food reservation and quantity management
- [ ] Collection confirmation and pickup coordination
- [ ] Expiry notifications
- [ ] Connect mobile application to the API
- [ ] Automated tests and production deployment
- [ ] Verified impact reporting

## Contributing

Suggestions and bug reports are welcome. Open an issue or submit a pull request describing the proposed change and how it was tested. Do not include credentials, personal data or database exports.

## License

No license has been specified in the supplied project. Public visibility does not itself grant permission to reuse or redistribute the code. A license may be added by the project owner.

---

**Floop — Rescue food. Support people. Waste less.**
