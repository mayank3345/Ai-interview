# AI Resume & Interview Prep API

Express API using Neon Postgres, Drizzle ORM, Groq structured output, and in-memory PDF parsing.

## Setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `DATABASE_URL`, a random `JWT_SECRET` of at least 32 characters, and `GROQ_API_KEY`.
4. Run `npm run db:generate` and `npm run db:migrate` to create the tables in your Neon database.
5. Run `npm run dev` from the project root. This starts both the Express API and React frontend.

Install frontend packages once with `cd client && npm install` if they are not installed yet.

Vite serves the frontend at `http://localhost:5173` (or the next free port) and proxies `/api` requests to the Express API at `http://localhost:3001`. Keep the `npm run dev` terminal open while using the app. `npm run dev:api` starts only the backend; `npm run dev:client` starts only the frontend.

The API listens on port 3001 by default. The Groq key and database URL stay on the server; do not put them in frontend code or commit `.env`.

## Deploy to Vercel and Render

This project can deploy as two services: Vercel hosts the static Vite frontend, and Render runs the Express API. The frontend sends API requests directly to the Render URL in production; Vite's `/api` proxy is only for local development.

### 1. Deploy the API to Render

1. Push this repository to a Git provider that Render can access.
2. In Render, create a new Blueprint and select this repository. Render reads the root `render.yaml` and configures the `prepwise-api` web service.
3. Provide the requested secret values: `DATABASE_URL` from Neon and `GROQ_API_KEY` from Groq. Render generates `JWT_SECRET`. The build command installs dependencies and runs the Drizzle migrations; the start command is `npm start`.
4. After the first deploy, copy the service's public URL, such as `https://prepwise-api.onrender.com`. Check that appending `/api/health` returns `{"status":"ok"}`.

The Blueprint initially sets `CLIENT_ORIGIN` to the local development origin. Change it in the Render service's Environment settings to the production Vercel URL after deploying the frontend. Multiple allowed origins can be entered as a comma-separated list.

### 2. Deploy the frontend to Vercel

1. In Vercel, import the same repository and set **Root Directory** to `client`.
2. Use the Vite framework preset. The build command is `npm run build`, and the output directory is `dist` (Vercel detects these from the Vite project).
3. Add the `VITE_API_URL` environment variable with the Render API base URL, including `/api`, for example `https://prepwise-api.onrender.com/api`. This is a public API URL, not a secret. Set it for the deployment environments you use and redeploy after changing it.
4. Copy the Vercel production URL and set it as `CLIENT_ORIGIN` in Render. Save and redeploy the API so its CORS allowlist includes the frontend.

### 3. Verify the connection

Open the Vercel site, register or sign in, and confirm account requests reach the Render API. If the browser reports a CORS error, check that `CLIENT_ORIGIN` exactly matches the Vercel origin (scheme and hostname, without a path). If the API URL is incorrect, check `VITE_API_URL` in Vercel and redeploy the frontend.

Render requires web services to bind on `0.0.0.0` and the `PORT` environment variable. `server.js` uses Render's `PORT` when present and falls back to `3001` for local development. [Render web service port requirements](https://render.com/docs/web-services)

## Application Workflow

```mermaid
flowchart TD
    A[Register or sign in] --> B[API returns JWT and account details]
    B --> C[Frontend stores token and user in Redux]
    C --> D[Choose resume PDF and paste job description]
    D --> E[POST /api/analyses with Bearer token]
    E --> F[Rate limit and verify JWT]
    F --> G[Keep PDF in memory and extract selectable text]
    G --> H[Send resume text and job description to Groq]
    H --> I[Validate structured JSON response]
    I --> J[Transaction: decrement credit and save analysis]
    J --> K[Return analysis to frontend]
    K --> L[Update selected result, user credits, and Redux history]
    L --> M[Show match score, keywords, bullet suggestions, and practice questions]
    C --> N[Open recent analysis]
    N --> O[GET /api/analyses/:id for this user]
    O --> M
```

### Request details

1. Register or sign in from the React app. The API returns a signed JWT and account details; the frontend keeps the token in local storage and the user in the Redux store.
2. Upload one PDF resume (maximum 5 MB) and paste a job description (50–20,000 characters). The browser sends both as multipart form data with the JWT.
3. The API applies its rate limit, verifies the JWT, extracts text from the in-memory PDF, and asks Groq for a schema-constrained JSON result.
4. After the AI response, a Neon transaction conditionally deducts one credit and saves the analysis. If the save fails, the credit deduction rolls back.
5. The API returns the saved analysis. The frontend updates the selected analysis, refreshes the account credits and recent history, and shows the result dashboard.
6. Selecting a history item fetches that analysis from the API. The query is scoped to the signed-in user.

Requests can return `401` for a missing or invalid JWT, `402` when no credits remain, `413` when a PDF exceeds the upload limit, `422` when the PDF has too little selectable text, or `503` when the Groq key is not configured.

## Endpoints

- `GET /api/health`
- `POST /api/auth/register` with `{ "name", "email", "password" }`
- `POST /api/auth/login` with `{ "email", "password" }`
- `GET /api/auth/me` (Bearer token; current account and credits)
- `POST /api/analyses` (Bearer token; multipart fields `resume` PDF and `jobDescription`)
- `GET /api/analyses` (Bearer token; current user's recent history)
- `GET /api/analyses/:id` (Bearer token; current user's analysis)

Registration returns a JWT and starts the account with five analysis credits. Analysis requests are limited to five per hour per IP, and each successful analysis atomically saves the result and deducts one credit. Uploaded PDFs are held in memory, limited to 5 MB, and are not persisted as files.

## Notes

- The database connection uses Neon’s WebSocket driver because the analysis save and credit deduction need an interactive transaction.
- PDF extraction reads selectable text. Scanned image-only PDFs need OCR, which is not included.
- Keep the database and AI keys private. Use HTTPS when deploying and configure `CLIENT_ORIGIN` for the frontend URL.

## Backend Architecture

The backend separates URL mapping, request handling, and reusable request checks. `server.js` mounts routers and shared middleware. A request then passes through the route's middleware, reaches its controller, and calls database or AI service code as needed. Express forwards errors from async handlers to the final error middleware.

### Routes

Routes define which middleware and controller handle each endpoint. They should stay small and avoid database or business logic.

| File | What it does |
| --- | --- |
| `src/routes/auth.js` | Maps `POST /register` and `POST /login` to auth controllers. Adds `authenticate` to `GET /me`. The router is mounted at `/api/auth`. |
| `src/routes/analyses.js` | Applies `authenticate` to every analysis endpoint. Adds PDF upload middleware to `POST /`, then maps create, list, and detail requests to the analysis controller. Mounted at `/api/analyses`. |

### Controllers

Controllers read validated request data, choose response codes, and coordinate the database and analysis service.

| File | Handler | What it does |
| --- | --- | --- |
| `src/controllers/authController.js` | `register` | Validates name, email, and password; checks for an existing account; hashes the password; inserts the user; returns account details and a JWT. |
| `src/controllers/authController.js` | `login` | Validates email and password; checks the password hash; returns account details and a JWT on success. |
| `src/controllers/authController.js` | `getCurrentUser` | Loads the authenticated user's public account details and remaining credits. |
| `src/controllers/analysisController.js` | `createAnalysis` | Validates the job description, extracts text from the uploaded PDF, calls the analysis service, then saves the result and deducts a credit in one transaction. |
| `src/controllers/analysisController.js` | `listAnalyses` | Returns up to 50 recent analyses belonging to the authenticated user. |
| `src/controllers/analysisController.js` | `getAnalysis` | Validates the analysis ID and returns the record only if it belongs to the authenticated user. |

### Middleware

Middleware runs before a controller. It can allow a request to continue, send a response, or pass an error to the error handler.

| File | What it does |
| --- | --- |
| `src/middleware/auth.js` | Reads the Bearer token, verifies the JWT, and puts its user ID on `req.user`. Returns `401` if the token is missing or invalid. |
| `src/middleware/rateLimiters.js` | Defines separate IP limits: 20 auth requests per 15 minutes and 5 analysis requests per hour. `server.js` applies them to their routers. |
| `src/middleware/uploadResume.js` | Configures Multer to accept one PDF up to 5 MB and store it in memory. It does not write the uploaded file to disk. |
| `src/middleware/errorHandler.js` | Handles upload errors and unexpected errors after the routes. Oversized uploads return `413`; other upload rejections return `400`. |

### Services and database

| File | What it does |
| --- | --- |
| `src/services/analyzeResume.js` | Sends resume text and the job description to Groq and validates the structured response with Zod. |
| `src/db/client.js` | Creates the Neon/Drizzle database client using the connection string from `.env`. |
| `src/db/schema.js` | Defines the `users` and `analyses` tables, including the JSONB columns used for AI results. |
| `server.js` | Creates the Express app, sets CORS and JSON parsing, mounts rate-limited routers, and installs the error handler last. |

### Example: create an analysis request

1. `server.js` applies the analysis rate limit before the request enters `src/routes/analyses.js`.
2. The analysis router verifies the JWT with `authenticate`, then `uploadResume` parses the multipart PDF into memory.
3. `createAnalysis` validates the job description, extracts PDF text, and calls `analyzeResume`.
4. After Groq returns valid structured data, the controller saves the analysis and deducts one credit inside a Neon transaction.
5. The controller returns the saved analysis. If an async handler throws, Express passes the error to `errorHandler`.

## Frontend

The frontend is a Vite and React app. Pages compose reusable components, while Redux Toolkit holds data shared across pages. Form inputs and transient UI state, such as the selected PDF and open answer tips, stay local to their component.

### App entry and shared state

| File | What it does |
| --- | --- |
| `client/src/main.jsx` | Mounts React and wraps the app with the Redux `Provider`. Imports the global stylesheet. |
| `client/src/App.jsx` | Checks for a saved JWT, loads the current account from `/api/auth/me`, then displays the auth page or workspace. It also handles logout and refreshing account details. |
| `client/src/app/store.js` | Configures the Redux store and combines the auth and analysis reducers. |
| `client/src/features/auth/authSlice.js` | Stores the signed-in user and provides actions to set or clear it. The JWT itself is kept in local storage. |
| `client/src/features/analyses/analysesSlice.js` | Stores recent analysis history and the currently selected analysis. Provides actions to update or clear them. |
| `client/src/api.js` | Creates the Axios client with `/api` as its base URL. Adds the saved JWT as a Bearer token and extracts readable API errors. |

### Pages

Pages own the main screen flow and coordinate data requests with Redux.

| File | What it does |
| --- | --- |
| `client/src/pages/AuthPage.jsx` | Switches between registration and sign-in, sends credentials to the auth API, saves the returned JWT, and dispatches the user into Redux. |
| `client/src/pages/WorkspacePage.jsx` | Loads and selects analysis history, submits new analyses, refreshes credits, and composes the workspace layout. Keeps the current form fields and menu state local. |

### Components

| File | What it does |
| --- | --- |
| `client/src/components/Brand.jsx` | Displays the shared Prepwise logo. |
| `client/src/components/AppHeader.jsx` | Shows the signed-in user, sign-out action, and new-analysis action. |
| `client/src/components/AnalysisSidebar.jsx` | Shows the new-analysis shortcut, recent analyses, selected item, and remaining credits. |
| `client/src/components/AnalysisForm.jsx` | Renders the resume/job-description form, input guidance, validation feedback, and submission button. |
| `client/src/components/ResumeUpload.jsx` | Handles drag-and-drop and file selection for one PDF up to 5 MB. Keeps the file in memory in the browser until submission. |
| `client/src/components/AnalysisResults.jsx` | Switches between bullet suggestions and interview practice questions. |
| `client/src/components/MatchSummary.jsx` | Shows the role match, score summary, and keyword suggestions. |
| `client/src/components/ScoreRing.jsx` | Draws the circular score indicator. |
| `client/src/components/BulletSuggestions.jsx` | Displays original resume bullets beside tailored rewrite suggestions. |
| `client/src/components/InterviewQuestions.jsx` | Lists practice questions and toggles their answer tips. |

### Frontend request flow

1. `main.jsx` provides the Redux store. `App.jsx` checks local storage for a JWT and requests the current account before showing the workspace.
2. `AuthPage` sends register/login requests through `api.js`. On success, it stores the JWT in local storage and dispatches the user to Redux.
3. `WorkspacePage` loads recent analyses. The Axios interceptor adds the Bearer token to requests automatically.
4. `AnalysisForm` gathers a PDF and job description. `WorkspacePage` sends them as multipart data to `POST /api/analyses`.
5. The returned analysis is saved as the selected analysis in Redux. The page refreshes history and account credits, then `AnalysisResults` and its child components render the dashboard.
6. Selecting a history item requests its details and updates the selected analysis in Redux. The sidebar and results view then reflect the selection.

### Styling and development server

| File | What it does |
| --- | --- |
| `client/src/styles.css` | Defines the app’s visual styles, responsive layouts, and Tailwind directives. |
| `client/vite.config.js` | Configures React, the local dev server, and the `/api` proxy to Express on port 3001. `CLIENT_PORT` can set a different frontend port. |
| `client/tailwind.config.js` | Tells Tailwind which frontend files to scan for class names. |
| `client/postcss.config.js` | Runs Tailwind and Autoprefixer during CSS processing. |
| `client/index.html` | Provides the page shell and root element for React. |

## Interview Walkthrough

### “Tell me about this project”

> I built Prepwise, a full-stack resume and interview preparation app. A user creates an account, uploads a PDF resume, and pastes in a job description. The Express API authenticates and rate-limits the request, keeps the PDF in memory, extracts its text, and sends that text with the job description to Groq. I use structured JSON output and validate the result before saving it. The result includes an AI-generated match score, keywords to consider, suggested bullet rewrites, and interview questions with answer tips.
>
> The app stores accounts and analysis history in Neon Postgres, using Drizzle ORM. The analysis output is stored in JSONB, and the credit deduction and analysis save happen in one database transaction. On the frontend, React renders the upload and results screens, while Redux Toolkit shares the signed-in user and analysis history across the app. I also separated routes, controllers, and middleware so URL mapping, request handling, and shared concerns such as authentication and uploads each have a clear place.
>
> A few design decisions I focused on were keeping the AI and database keys on the server, not storing uploaded PDF files, checking that each history request belongs to the signed-in user, and validating the AI response before relying on it. The project brought together file handling, authentication, structured AI output, and transactional database writes in one end-to-end workflow.

### If asked to go deeper

- **Why Neon and Drizzle?** Postgres gives users and analyses relational ownership and transactions. Drizzle keeps the table definitions and queries close to the application code, while JSONB fits the AI-generated arrays without adding a table for every result shape.
- **How do you handle the PDF?** Multer accepts one PDF up to 5 MB and stores it in memory. The API extracts selectable text with `pdf-parse`; it does not save the uploaded file. Scanned image-only PDFs need OCR, which is not implemented.
- **How do you handle AI output?** Groq is asked for a strict JSON Schema response. Zod validates the parsed object before the API stores or returns it. The score is an AI-generated estimate to help tailor preparation, not a guarantee of how a particular ATS will rank the resume.
- **How do you protect user data?** Passwords are hashed, authenticated routes use a signed JWT, analysis queries are scoped to the user ID, the upload and AI endpoint are rate-limited, and API keys stay on the server.
- **What would you improve next?** Add OCR for image-based resumes, integration tests for auth and analysis flows, and an interactive practice mode that evaluates a user's spoken or typed interview answer.

## Resume Entry

**Prepwise — AI-Powered Resume & Interview Prep Tool**  
*React, Redux Toolkit, Node.js, Express, Neon Postgres, Drizzle ORM, Groq*

- Built a full-stack app that analyzes PDF resumes against job descriptions and generates tailored match scores, keyword suggestions, bullet rewrites, and interview questions.
- Implemented authenticated resume uploads with JWT, bcrypt password hashing, request rate limits, in-memory PDF processing, and user-scoped analysis history.
- Integrated Groq structured outputs with schema validation to return consistent analysis data.
- Designed Neon/Postgres storage with JSONB for AI results and transactions to save analyses and deduct usage credits atomically.
