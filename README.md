# IntelliGuard

Face-recognition suspect search for police records: a React dashboard in front
of a FastAPI and MySQL service that matches an uploaded photo or video against
the faces on file.

![The database screen](docs/screenshots/database.png)

**Live demo:** https://tukabelal.github.io/IntelliGuard/ - a static build with
sample data running in the browser. Sign in with any ID and password; use
`admin` to see the administrator view. No backend is involved, so the records
reset when you reload.

## What it does

- Sign in with a government officer ID. Access tokens are JWTs; the role
  (`admin` or `viewer`) comes from the database.
- Browse the suspect and officer records, search across every field, open a
  record to see all of its details, and add, edit or delete records.
- Add a suspect with a photo. The API detects the face, stores a 512-dimension
  FaceNet vector, and keeps the image under a generated file name.
- Upload a photo or a video on the home screen to find which suspects appear in
  it. Each match comes back with a similarity percentage and the suspect's
  details.
- Change your password, or delete your account.

## How it works

| Part | Stack |
| --- | --- |
| Frontend | React 19, Vite, React Router, TanStack Query, Bootstrap, Formik and Yup, Font Awesome |
| Backend | FastAPI, SQLAlchemy 2, MySQL 8, PyMySQL |
| Recognition | MTCNN for face detection, FaceNet (keras-facenet) for embeddings, OpenCV for image and video decoding |
| Auth | bcrypt password hashes, HS256 JSON Web Tokens |

The recognition path:

1. MTCNN finds each face in the frame and crops it.
2. FaceNet turns the crop into a 512-dimension vector, scaled to unit length.
3. The upload is compared with every stored vector using euclidean distance.
4. Anything under `FACE_MATCH_THRESHOLD` (0.6 by default) counts as a match, and
   the distance is turned into a percentage: `(1 - distance / threshold) * 100`.
   The closest match per suspect is the one shown.

A face vector is computed once, when the suspect's photo is uploaded, so a
search only compares vectors.

## Screenshots

| Dashboard | Record details |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Record details](docs/screenshots/record-details.png) |

| Sign in | Database |
| --- | --- |
| ![Sign in](docs/screenshots/login.png) | ![Database](docs/screenshots/database.png) |

## Run it locally

You need Python 3.10+, Node 18+ and a MySQL 8 server.

### 1. Database

```sql
CREATE DATABASE intelliguard CHARACTER SET utf8mb4;
```

### 2. Backend

```bash
cd Backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env              # then edit DATABASE_URL and JWT_SECRET

python -m app.scripts.seed_roles
ADMIN_PASSWORD='choose-a-password' python -m app.scripts.create_admin
uvicorn app.main:app --reload
```

The API is on http://127.0.0.1:8000 and its interactive docs are on
http://127.0.0.1:8000/docs. Tables are created on startup. The first face
recognition run downloads the FaceNet weights (around 90 MB), so it takes a
minute longer than the runs after it.

### 3. Frontend

```bash
cd Frontend
npm install
npm run dev
```

http://localhost:5173. If the API is not on the default address, set
`VITE_API_URL` in `Frontend/.env.local`.

### Configuration

| Variable | Where | Default |
| --- | --- | --- |
| `DATABASE_URL` | Backend | `mysql+pymysql://root:@localhost:3306/intelliguard` |
| `JWT_SECRET` | Backend | a development placeholder, with a warning in the log |
| `JWT_EXPIRY_HOURS` | Backend | `2` |
| `UPLOAD_DIR` | Backend | `Backend/uploads` |
| `FACE_MATCH_THRESHOLD` | Backend | `0.6` |
| `CORS_ORIGINS` | Backend | the Vite dev server |
| `VITE_API_URL` | Frontend | `http://127.0.0.1:8000` |

## Tests

```bash
cd Backend
pip install -r requirements-dev.txt
pytest        # password hashing, tokens, the match maths, and the route table
ruff check .
```

The tests do not need MySQL or the face models: the maths and the token
handling are separated from the TensorFlow code on purpose.

The frontend is checked with `npm run lint` (ESLint).

## Demo build

`npm run build:demo` produces the static site published to GitHub Pages. In
that build every API call is answered in the browser by
`Frontend/src/api/demo/adapter.js`, which serves the invented records in
`fixtures.js`. Nothing is sent anywhere and a "Demo build - sample data" badge
is shown on every screen.

## Project layout

```
Backend/
  app/
    main.py            FastAPI app, CORS, static uploads
    config.py          settings from the environment
    security.py        bcrypt hashing and JWT helpers
    deps.py            authentication and role dependencies
    models.py          SQLAlchemy models
    schemas.py         request and response shapes
    routers/           auth, officers, suspects, detection, database view
    services/          face recognition, matching maths, file storage
    scripts/           seed roles, create the first admin
  tests/
Frontend/
  src/
    api/               one axios client plus one module per resource,
                       the query cache and its keys
    auth/              session context and route guard
    components/        one folder per screen
    hooks/             useQuery reads and useMutation writes per resource
    config/            environment values
docs/screenshots/
```

## How the frontend talks to the API

Every read is a `useQuery` and every write is a `useMutation` from TanStack
Query; no screen fetches inside `useEffect` or keeps its own copy of a list.

| Hook | What it does |
| --- | --- |
| `useSuspects()` | The suspect table, one cache entry shared by every screen |
| `useSuspect(id)` | One suspect with its media, fetched only when a dialog opens |
| `useOfficers()` | The officers and admins table |
| `useCreateSuspect()`, `useUpdateSuspect()`, `useDeleteSuspect()` | The suspect writes; each invalidates the suspect key, so the table refetches |
| `useCreateOfficer()`, `useUpdateOfficer()`, `useDeleteOfficer()` | The same for officers |
| `useAddSuspectMedia()` | Extra photos or video on an existing suspect |
| `useLogin()`, `useChangePassword()`, `useDeleteAccount()` | The account writes; signing in and out clears the cache |
| `useDetectFace()` | The photo or video upload on the home screen |

`src/api/queryKeys.js` holds the keys, and `src/api/queryClient.js` holds the
one cache: a 30-second `staleTime`, no refetch on window focus, one retry for a
read and none for a write.

## Sample data

Every record in the demo build is invented: names, national IDs, addresses and
case notes are made up, and the photos used on the home screen are stock
placeholders. No real person's data is in this repository.

## Limitations

- No database migrations yet; the tables are created from the models at
  startup. Alembic would be the next step.
- The alerts panel on the home screen is static placeholder UI; it is not fed
  by the API.
- The API is built to run on a normal host. It needs MySQL and TensorFlow, so
  it does not fit a serverless platform.
- Recognition is a demonstration of the pipeline, not a validated biometric
  system. Thresholds, liveness checks and audit trails would be needed before
  any real use.

## Author

Tuka Muhamed - [@tukabelal](https://github.com/tukabelal)
