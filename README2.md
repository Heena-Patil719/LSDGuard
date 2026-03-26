# LSDGuard: Comprehensive Project Overview

This document provides a detailed and deep-dive overview of the **LSDGuard** web application repository. It focuses exclusively on the React web frontend, the Node.js/Express backend API, and the Python FastAPI Machine Learning service.

## 1. Project Purpose & Usefulness
**Usefulness:** 
LSDGuard is a full-stack tool intended to aid farmers, veterinarians, and cattle owners in the early detection and management of **Lumpy Skin Disease (LSD)** in cows. This disease affects cattle significantly, and early response is crucial. 
The web application provides a holistic dashboard where users can manage their cattle profiles, securely store medical and vaccination histories, track local outbreak hotspots on an interactive map, and upload body-scan images to receive an AI-assisted prediction of LSD risk and severity. It empowers rural and agricultural workers with advanced AI-driven diagnostics through a straightforward web interface.

---

## 2. Technology Stack & Languages Used

### Languages Used:
- **JavaScript (ES6+)**: Used for the frontend web application (React) and the backend API server (Node.js/Express). JavaScript provides a unified language ecosystem, making it easier for developers to build the complete CRUD lifecycle cleanly.
- **Python (3.x)**: Used entirely for the Machine Learning (ML) pipeline. It handles model training, inference APIs, and dataset processing. Python is the industry standard for AI and computer vision due to its robust ecosystem (NumPy, PyTorch).
- **HTML/CSS**: Used for structuring and styling the web frontend.

### Database Used:
- **MongoDB (via Mongoose)**:
   - **Why?**: MongoDB is a highly scalable NoSQL database. Cattle data (which includes variable arrays of vaccination slots, multi-image reports, metadata, locations, and flexible schema designs) fits perfectly into JSON-like Document structures instead of strict relational tables. It handles large nested objects comfortably and allows fast iteration as features expand.

---

## 3. Packages Used & Why They Are Used

### Web Frontend (`LSDGuard/src` - React / Vite)
- **`react` & `react-router-dom`**: For building dynamic, component-based Single Page Applications (SPAs) logically routed on the client side for a smooth, app-like user experience.
- **`react-leaflet` & `leaflet`**: Used for rendering interactive geographical maps (specifically on the Outbreak/Hotmaps page), allowing users to see the spread of the disease based on the geographical radius of reported cases.
- **`vite`**: A modern, extremely fast build tool and development server that significantly speeds up the frontend development process compared to older bundlers like Webpack.
- **`jspdf` & `html2canvas`**: Used for generating, drawing, and downloading cattle health PDF reports dynamically directly from the user's browser view.
- **`lucide-react`**: Provides a beautiful, consistent, and lightweight set of SVG icons for the web UI.
- **`sweetalert2`**: Replaces standard browser alert popups with stylized, responsive, and customizable modal dialogues.
- **`@emailjs/browser` & `emailjs-com`**: Allows sending support and notification emails straight from the client side without needing to set up a custom SMTP email server logic.

### Node.js Backend API (`LSDGuard/backend`)
- **`express`**: The core, fast, and minimalist routing framework for handling HTTP requests (REST API) from the frontend.
- **`mongoose`**: An Object Data Modeling (ODM) library for MongoDB and Node.js. It manages relationships between data, provides strict schema validation (ensuring required fields like `cowName` or `owner` exist), and translates between objects in code and the representation of those objects in MongoDB.
- **`multer`**: Crucial middleware for handling `multipart/form-data`, specifically used for processing and saving the physical cattle images uploaded by the user to the server.
- **`pdfkit`**: Used for programmatically drawing complex, professional PDF reports on the server side when a scan is completed and returning the file path.
- **`bcryptjs`**: A secure encryption package used to salt and hash user passwords before storing them.
- **`jsonwebtoken` (JWT)**: Used for managing secure user session state via signed tokens.

### Python ML Service (`LSDGuard/backend/predict.py` & Training)
- **`fastapi` & `uvicorn`**: FastAPI is a modern, ultra-fast web framework for building APIs with Python. Uvicorn is the async server that powers it. It's chosen because the ML inference needs to be exposed as a highly performant web endpoint.
- **`torch` (PyTorch) & `torchvision`**: The foundational deep learning framework used to construct, train, and run the `efficientnet_b0` computer vision models for predicting LSD risk from images.
- **`pillow`, `numpy`**: Essential for loading, math-transforming, resizing, and validating raw image matrix data prior to running the image through the PyTorch model inference.
- **`tensorflow` & `imagehash`**: Used in the utility scripts (`augment_dataset.py`, `clean_dataset.py`) for generating synthetic training data and removing duplicate images to improve model accuracy.

---

## 4. How Data is Stored in the DB (MongoDB)

Data is strictly organized into Collections via Mongoose schema definitions:
1. **Users Collection:** Contains user identity details (`name`, `email`, `role`, location coordinates, securely hashed password). Each user is assigned a unique Mongo `ObjectId` (`_id`).
2. **Cows Collection:** Contains the profile of the cattle (`cowName`, `breed`, `vaccinationSlots`, `owner`). The `owner` field explicitly references the User's `_id`, binding the cow record to the specific farmer/vet.
3. **Scans Collection:** Contains ML prediction records, reported symptoms, image paths, and report PDF links. Each scan is mapped via `cowId` to the specific cow. 

This relational structure simulated under NoSQL ensures queries trace downwards logically (User -> Cow -> Scans).

---

## 5. Security Measures & User Data Protection

1. **Password Protection:** 
   - The backend uses **`bcryptjs`** to salt and hash user passwords before storing them in MongoDB. This ensures that even in the event of a database breach, user passwords remain completely unreadable and protected against rainbow table attacks.
2. **Authorization (JWT) & Data Segregation:** 
   - The backend utilizes **JSON Web Tokens (JWT)** for strict session control. When a user logs in successfully, they receive a signed JWT token.
   - When the frontend attempts to fetch cows or scans, it must pass this token in the HTTP `Authorization` header.
   - The Node backend decodes this token to identify the individual user's `_id` and then explicitly limits database queries to match *only* the records where `owner: userId`. This guarantees users cannot manipulate or view data belonging to other accounts, maintaining horizontal data security.
3. **Environment Secrets:** 
   - Sensitive configurations like the `MONGO_URI`, JWT secret keys, and server `PORT` are kept securely in `.env` files and ignored from version control (via `.gitignore`), mitigating the risk of credential scraping.

---

## 6. How the Interactive Map Works

1. **Library & Rendering (`OutbreakPage.jsx`):**
   - The web app utilizes **`react-leaflet`**, an open-source React wrapper for the Leaflet JS mapping library.
   - It constructs a `<MapContainer>` UI component layered with a `<TileLayer>` that pulls world map imagery from OpenStreetMap (or CartoDB for Dark/Satellite modes).
2. **Data Sourcing & Geolocation:**
   - The frontend fetches the geographic coordinates (Latitude / Longitude) attached to registered users/farms from the Express backend via the API.
   - It processes this array of farmer data to extract their `cowDetails` and identify active cases of Lumpy Skin Disease based on their historical ML scanning `maxLsdPercent` risk averages.
3. **Visual Markers & Clustering:**
   - For every location containing an LSD case or a registered farmer, the app places an interactive `<Marker>` on the map template. 
   - It also plots `<Circle>` elements around high-risk areas—showing immediate "Hotspot zones"—by evaluating distances using simple geographical mathematics. 
   - Users can click on these markers to reveal a `<Popup>` containing the farmer’s data, number of suspected LSD cows, and localized disease severity percentages.

---

## 7. Detailed Flow: The Disease Scanning Process

This is the most critical pipeline of the project. Here is **in detail** how the prediction flow works across the React frontend, Node backend, and Python ML service:

1. **User Initiation (React Web App):**
   - The farmer/vet logs in and navigates to the "Upload Scan" page for a previously registered Cow profile.
   - The user selects and uploads photos of the cow from 3 to 5 distinct bodily angles (e.g., side, neck, legs). They also fill out a contextual checklist (e.g., Does the cow have a fever? Is milk production reduced? Is the lighting daylight?).
2. **Frontend Submission:**
   - The React frontend packages the boolean symptoms and the raw binary image data into a `FormData` object.
   - It sends an HTTP POST request directly to the **Python FastAPI ML Service** (running on port `8000`).
3. **Machine Learning Pipeline (Python):**
   - The FastAPI server receives the request. It first validates the shapes and formats of the images using `pillow`.
   - It pre-processes the image tensors (resizing to model dimensions, normalizing colors) and feeds them into the PyTorch `model.pt` (`efficientnet_b0`).
   - The PyTorch model infers the probability of Lumpy Skin Disease (LSD) risk for each image individually. It then calculates an aggregated `avg_score`, an `lsd_percent` risk string, severity string (e.g., "High Risk"), and determines which parts of the body are most impacted.
   - It returns a detailed JSON payload containing these predictions back to the React frontend.
4. **Data Aggregation and Persistence (Node.js/MongoDB):**
   - Once the React frontend receives the successful ML payload, it bundles the AI's prediction results alongside the original image files and sends a secondary POST request to the **Node.js Express Backend** (running on port `5000`, e.g., `/api/scan/upload`).
   - The Node.js backend uses `multer` to save the physical images locally into the `backend/uploads/` directory.
   - Mongoose intercepts the data, constructs a new `Scan` document linking the `cowId`, the observed symptoms, and the detailed ML scores, and permanently saves this row into the MongoDB collection.
5. **PDF Report Generation (Node.js):**
   - Immediately after MongoDB saves the scan, the Node backend triggers `pdfkit`.
   - It draws a clean, printable PDF report containing the date, cow details, disease severity, AI-detected signs, suggested vet remedies, and thumbnail previews of the uploaded images. This PDF is also saved to the disk, and its path is appended to the `Scan` record in the database.
6. **User Resolution:**
   - The backend responds with a standard '200 OK' and the completed scan data object.
   - The React frontend routes the user to the `ScanResult` page, where they safely review the AI's breakdown of the disease severity. The user is provided a button to download the finalized PDF report, enabling them to easily share the medical assessment with a professional veterinarian.
