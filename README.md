# LSDGuard

LSDGuard is a full-stack cattle health monitoring project focused on early support for **Lumpy Skin Disease (LSD)** detection. The project combines a React frontend, a Node.js/Express backend, MongoDB for data storage, and a Python-based machine learning service for image prediction.

This README is written as a developer guide for programmers joining the project. It explains the architecture, languages, packages, setup flow, data layout, ML pipeline, and important implementation details found in the repository.

## 1. Project Purpose

The application helps farmers and veterinary users:

- create accounts and log in
- register cows and store cow records
- upload scan images from multiple body angles
- run AI-assisted LSD prediction on uploaded images
- store scan history with metadata and symptoms
- generate downloadable PDF scan reports
- manage vaccination reminders and completion tracking
- view disease information and help/support content
- use the UI in multiple languages

## 2. Technology Stack

### Frontend

- **Language:** JavaScript
- **Framework:** React 19
- **Build tool:** Vite 7
- **Routing:** React Router DOM 7
- **UI helpers:** Lucide React, SweetAlert2
- **PDF/export on client:** jsPDF, html2canvas
- **Auth integration:** Firebase Authentication with Google sign-in
- **Email/support packages present:** `@emailjs/browser`, `emailjs-com`

### Backend API

- **Language:** JavaScript
- **Runtime:** Node.js
- **Framework:** Express 5
- **Database:** MongoDB with Mongoose
- **File upload handling:** Multer
- **PDF generation:** PDFKit
- **Config management:** dotenv
- **Password hashing:** bcryptjs

### Machine Learning Service

- **Language:** Python
- **Inference API:** FastAPI
- **Deep learning:** PyTorch, Torchvision
- **Image processing:** Pillow, NumPy
- **Training scripts:** PyTorch
- **Dataset augmentation / validation utilities:** TensorFlow, ImageHash, tqdm

## 3. Languages Used In This Repository

- **JavaScript / JSX** for the frontend and backend
- **Python** for model training, prediction, dataset cleaning, and augmentation
- **CSS** for frontend styling
- **JSON** for package locks and model configuration data

There is **no TypeScript** in the current codebase.

## 4. High-Level Architecture

```text
React + Vite frontend
        |
        | HTTP
        v
Node/Express backend --------------> MongoDB
        |
        | stores uploads, reports, metadata
        v
backend/uploads + generated PDF reports

React frontend
        |
        | HTTP multipart image upload
        v
FastAPI ML service
        |
        v
PyTorch model inference from backend/model.pt
```

### Flow of a scan

1. A user selects a registered cow.
2. The frontend uploads 3 to 5 images to the ML service.
3. The ML service validates that the images are cow-skin related and predicts LSD risk.
4. The frontend sends the prediction result plus uploaded images to the Node backend.
5. The backend stores the scan in MongoDB and generates a PDF report.
6. The user can later view history, reports, and cow details.

## 5. Repository Structure

```text
LSDGuard/
├── backend/                 # Express API, MongoDB models, uploads, ML model files
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API route modules
│   ├── uploads/             # Uploaded images and generated PDFs
│   ├── db.js                # MongoDB connection
│   ├── server.js            # Express server entry point
│   ├── predict.py           # FastAPI ML inference service
│   ├── model.pt             # Trained PyTorch model weights
│   └── yolov8n.pt           # Extra model file currently present in repo
├── src/                     # React frontend source
│   ├── components/          # Shared UI components
│   ├── context/             # Language context provider/hooks
│   ├── i18n/                # Translation dictionaries
│   ├── login/               # Login and signup pages
│   ├── pages/               # App pages
│   ├── services/            # Frontend API helpers
│   └── firebase.js          # Firebase config
├── dataset/                 # Training/validation/test images
├── train_model.py           # Model training script
├── augment_dataset.py       # Dataset augmentation script
├── clean_dataset.py         # Dataset cleanup / duplicate removal
├── verify_labels.py         # Dataset class verification helper
├── package.json             # Frontend package config
└── vite.config.js           # Vite config
```

## 6. Main Functional Areas

### Authentication

- email/password signup and login through backend routes
- Google login through Firebase Authentication
- user profile editing with image upload

### Cow Management

- add cow with image and optional health report
- store gender, milk production, age, vaccination info
- upload multiple doctor reports
- delete cows and related scans

### Health Scanning

- upload body-view images: side, neck, back, legs, under-belly
- capture checklist flags such as daylight, centered image, and clarity
- capture early symptom flags
- call ML prediction API
- save prediction results to backend

### Reports

- generate PDF report on backend using PDFKit
- download PDF report from frontend
- include severity, detected signs, remedies, immediate actions, and vet suggestions

### Vaccination Tracking

- save pending/completed vaccination counts
- maintain `vaccinationSlots`
- schedule and complete reminders

### Localization

The app currently includes translation support for:

- English
- Hindi
- Marathi
- Telugu
- Tamil

## 7. Frontend Pages Found In The Project

The current frontend includes these route-level pages/components:

- `Landing`
- `Login`
- `Signup`
- `Home`
- `AddCow`
- `ViewAllCows`
- `UploadScan`
- `ScanResult`
- `CowsPage`
- `CowDetails`
- `CowReports`
- `DiseaseInfo`
- `EditProfile`
- `VaccinationTracker`
- `ScannerHelp`
- `ContactSupport`
- `AboutLSDGuard`
- `PastHistory`

## 8. Frontend Dependencies

These are the packages currently declared in the root `package.json`.

### Runtime dependencies

- `@emailjs/browser`
- `bcrypt`
- `emailjs-com`
- `firebase`
- `html2canvas`
- `jspdf`
- `lucide-react`
- `multer`
- `pdfkit`
- `react`
- `react-dom`
- `react-google-autocomplete`
- `react-router-dom`
- `sweetalert2`

### Dev dependencies

- `@eslint/js`
- `@types/react`
- `@types/react-dom`
- `@vitejs/plugin-react`
- `eslint`
- `eslint-plugin-react-hooks`
- `eslint-plugin-react-refresh`
- `globals`
- `vite`

### Notes

- `multer` and `pdfkit` appear in the frontend package list even though they are usually backend-side packages.
- `bcrypt` exists in the frontend root package, while the backend actually uses `bcryptjs`.
- Some packages may be historical or currently underused, but they are present in the project configuration.

## 9. Backend Dependencies

These are the packages currently declared in `backend/package.json`.

- `bcryptjs`
- `cors`
- `dotenv`
- `express`
- `jsonwebtoken`
- `mongoose`
- `multer`
- `pdfkit`
- `python-shell`

### Notes

- `jsonwebtoken` is installed, but the current auth flow in the inspected code does not yet fully use JWT-protected routes.
- `python-shell` is installed, but the current frontend talks directly to the FastAPI service for prediction instead of going through Node for ML inference.

## 10. Python Dependencies

The repository does **not** currently include a `requirements.txt` or `pyproject.toml`, so these packages are inferred from the Python source files:

### Required for ML inference

- `fastapi`
- `uvicorn`
- `numpy`
- `torch`
- `torchvision`
- `pillow`

### Required for training / dataset utilities

- `tensorflow`
- `imagehash`
- `tqdm`

### Standard library modules used

- `io`
- `json`
- `os`
- `pathlib`
- `typing`

## 11. Data Model Summary

### User

Fields found in `backend/models/User.js`:

- `name`
- `mobile`
- `email`
- `location`
- `role` with values `Farmer` or `Vet`
- `password`
- `otp`
- `otpExpiry`
- `profileImage`

### Cow

Fields found in `backend/models/Cow.js`:

- `owner`
- `ownerName`
- `cowName`
- `gender`
- `milkProduction`
- `dateOfBirth`
- `ageYears`
- `ageMonths`
- `vaccinationsDone`
- `vaccinationsPending`
- `pendingVaccinationDate`
- `pendingVaccinationDoctor`
- `vaccinationSlots`
- `photo`
- `healthReport`
- `doctorReports`

### Scan

Fields found in `backend/models/Scan.js`:

- `cowId`
- `side`
- `neck`
- `back`
- `legs`
- `under`
- `lsd_percent`
- `avg_score`
- `severity`
- `daylight`
- `centered`
- `clear`
- `symptom_fever`
- `symptom_milkReduced`
- `symptom_eatingLess`
- `symptom_discharge`
- `symptom_vaccinated`
- `villageName`
- `animalAge`
- `per_image`
- `per_image_severity`
- `visibility_scores`
- `reportDate`
- `reportFile`
- `createdAt`

## 12. API Routes Found In The Backend

### Auth routes

Base path: `/api/auth`

- `POST /signup`
- `POST /login`
- `GET /users`

### Cow routes

Base path: `/api/cow`

- `POST /add`
- `GET /user/:userId`
- `GET /:id`
- `POST /:id/report`
- `DELETE /:id/report`
- `POST /:id/report/delete`
- `PUT /:id/vaccination/schedule`
- `PUT /:id/vaccination/complete`
- `DELETE /:id`

### Scan routes

Base path: `/api/scan`

- `POST /upload`
- `GET /cow/:cowId`
- `POST /:id/report/regenerate`
- `DELETE /:id`
- `POST /:id/delete`

### User routes

Base path: `/api/user`

- `GET /:id`
- `PUT /update/:id`

### ML route

FastAPI service:

- `POST /predict`

## 13. Dataset Layout

The project includes a local dataset under `dataset/`.

### Observed class folders

- `dataset/train/Lumpy Skin`
- `dataset/train/Normal Skin`
- `dataset/val/Lumpy Skin`
- `dataset/val/Normal Skin`
- `dataset/test/LumpySkin`
- `dataset/test/NormalSkin`

### Observed image counts

- `train/Lumpy Skin`: 3123 images
- `train/Normal Skin`: 4982 images
- `val/Lumpy Skin`: 267 images
- `val/Normal Skin`: 440 images
- `test/LumpySkin`: 135 images
- `test/NormalSkin`: 220 images

### Important note

`backend/predict.py` also looks for:

- `dataset/NotCowSkin`

That folder is currently **missing** in this repository. The code handles the missing folder by disabling the non-cow prototype fallback.

## 14. Machine Learning Pipeline

### Training

The training script is `train_model.py`.

It currently:

- uses `torchvision.datasets.ImageFolder`
- trains on `dataset/train`
- validates on `dataset/val`
- uses `efficientnet_b0`
- saves the best model to `backend/model.pt`
- tracks F1 score and accuracy
- oversamples the `Lumpy Skin` class with weighted sampling
- uses a lower decision threshold to improve lumpy-case recall

### Inference

The prediction service is `backend/predict.py`.

It currently:

- loads the saved classifier from `backend/model.pt`
- defaults to `efficientnet_b0`
- supports `vit_b_16` if configured in `model_config.json`
- validates uploaded images using ViT embedding similarity
- requires 2 to 5 images on the ML API
- returns overall LSD risk percentage, average score, per-image scores, per-image severity, visibility scores, severity label, and validation scores

### Dataset utility scripts

- `augment_dataset.py`: creates augmented images using TensorFlow `ImageDataGenerator`
- `clean_dataset.py`: removes corrupted and duplicate images
- `verify_labels.py`: prints the detected class names from the dataset

## 15. Environment Variables

### Backend `.env`

The backend code uses these environment variables:

- `MONGO_URI`
- `MONGO_DB_NAME`
- `PORT`

Example:

```env
MONGO_URI=mongodb://127.0.0.1:27017
MONGO_DB_NAME=LSDGuard
PORT=5000
```

### Frontend `.env`

The frontend reads these variables in different files:

- `VITE_API_BASE`
- `VITE_ML_API`
- `VITE_ML_API_URL`
- `VITE_FILE_BASE`
- `VITE_AI_REMEDY_URL`

Example:

```env
VITE_API_BASE=http://localhost:5000
VITE_ML_API=http://localhost:8000
VITE_ML_API_URL=http://localhost:8000
VITE_FILE_BASE=http://localhost:5000/uploads
VITE_AI_REMEDY_URL=
```

### Important note about API base values

The code is not fully consistent:

- some files assume `VITE_API_BASE` includes `/api`
- some files assume `VITE_API_BASE` is only the host like `http://localhost:5000`

For new development, standardizing this is recommended.

## 16. How To Run The Project Locally

You will usually need **three terminals**:

- frontend
- backend API
- ML prediction service

### Step 1: Install frontend dependencies

From the project root:

```bash
npm install
```

### Step 2: Install backend dependencies

From the `backend` folder:

```bash
cd backend
npm install
```

### Step 3: Create Python virtual environment

From the project root:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Then install the inferred Python packages:

```bash
pip install fastapi uvicorn numpy torch torchvision pillow tensorflow imagehash tqdm
```

### Step 4: Configure environment variables

- create `backend/.env`
- optionally create a root `.env` or `.env.local` for Vite

### Step 5: Start the backend API

From `backend/`:

```bash
node server.js
```

Expected default port:

```text
http://localhost:5000
```

### Step 6: Start the ML service

From `backend/`:

```bash
uvicorn predict:app --reload --host 0.0.0.0 --port 8000
```

Expected default port:

```text
http://localhost:8000
```

### Step 7: Start the frontend

From the project root:

```bash
npm run dev
```

For LAN/mobile testing:

```bash
npm run dev -- --host
```

Expected default port:

```text
http://localhost:5173
```

## 17. Recommended Startup Order

1. Start MongoDB
2. Start the Node backend
3. Start the FastAPI ML service
4. Start the React frontend

## 18. Firebase Configuration

The file `src/firebase.js` contains a hardcoded Firebase project configuration and sets up:

- `getAuth`
- `GoogleAuthProvider`

This means Google sign-in is wired on the frontend side already. For production use, moving config values to environment variables would be cleaner.

## 19. PDF and Upload Behavior

### Backend-generated reports

The backend generates a PDF after a scan is saved. Reports include:

- date
- village
- preview image
- risk level
- severity
- detected signs
- suggested remedies
- immediate actions
- nearby veterinary experts
- symptom summary

### Upload storage

Uploaded files are stored in:

```text
backend/uploads/
```

The backend exposes them through:

```text
/uploads
```

## 20. Current Implementation Notes For Developers

These are useful things to know before modifying the project:

- frontend and backend are in the same repository but use separate `package.json` files
- the backend currently has no `npm start` or `npm dev` script; it is run manually with `node server.js`
- the ML service is separate from the Node backend and is started manually with Uvicorn
- there is no Python dependency lock file yet
- there is no automated test suite configured yet
- `backend/.env` exists locally in the repo folder, but environment values should not be committed going forward
- the project contains `backend/model.pt`, so inference can work without retraining if dependencies are installed
- `vite.config.js` includes a specific allowed ngrok host
- some auth-related packages are installed even though the present auth implementation is still fairly simple

## 21. Suggested Improvements For Future Contributors

If you continue developing this project, these are strong next improvements:

- add a `requirements.txt` or `pyproject.toml`
- add `npm` scripts for backend start/dev modes
- standardize frontend environment variable naming
- add API validation and authentication middleware
- move Firebase config to environment variables
- add automated tests for frontend, backend, and ML API
- document MongoDB schema evolution/migrations
- add a `.env.example`
- add a backend proxy route if you want all ML traffic to go through Node

## 22. Quick Setup Summary

```bash
# root
npm install

# backend
cd backend
npm install

# back to root
cd ..
python -m venv .venv
.venv\Scripts\activate
pip install fastapi uvicorn numpy torch torchvision pillow tensorflow imagehash tqdm

# terminal 1
cd backend
node server.js

# terminal 2
cd backend
uvicorn predict:app --reload --host 0.0.0.0 --port 8000

# terminal 3
npm run dev
```

## 23. Project Status

From the current codebase, LSDGuard is best described as:

- a working multi-module prototype / academic project
- a full-stack web application with real persistence and ML inference
- a project that is feature-rich but still needs cleanup, standardization, and deployment hardening

## 24. Maintainer Note

Because this README was generated from the current repository contents, it reflects the code as it exists now, including current inconsistencies and partially used packages. If the codebase changes, this README should be updated alongside the implementation.
