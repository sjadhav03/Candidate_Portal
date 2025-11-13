# Candidate Information & Video Submission Portal

A full-stack web application for candidates to submit their information along with resume and introduction video.

## 📋 Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **npm** (comes with Node.js)

## 🚀 Quick Setup

### 1. Clone/Download Project

```bash
mkdir candidate-portal
cd candidate-portal
```

### 2. Backend Setup

```bash
# Create backend folder
mkdir backend
cd backend

# Initialize npm
npm init -y

# Install dependencies
npm install express mongoose multer gridfs-stream cors dotenv

# Install dev dependency
npm install --save-dev nodemon
```

**Create `.env` file in backend folder:**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/candidatePortal
```

**Add to `package.json` scripts:**
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

Copy `server.js` file to backend folder.

### 3. Frontend Setup

```bash
# Go back to project root
cd ..

# Create React app with Vite
npm create vite@latest frontend -- --template react
cd frontend

# Install dependencies
npm install
npm install axios react-router-dom
```

Copy all frontend files:
- `src/App.jsx`
- `src/App.css`
- `src/main.jsx`
- `src/index.css`
- `index.html`
- Create `src/components/` folder and add:
  - `CandidateForm.jsx`
  - `VideoRecording.jsx`
  - `ReviewPage.jsx`

### 4. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**Or use MongoDB Atlas** - Update `.env` with your Atlas connection string

### 5. Run Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
 Backend runs on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
 Frontend runs on `http://localhost:5173`

## 📦 Dependencies

### Backend Dependencies
```json
{
  "express": "^4.18.2",
  "mongoose": "^7.6.3",
  "multer": "^1.4.5-lts.1",
  "gridfs-stream": "^1.1.1",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "nodemon": "^3.0.1" (dev)
}
```

### Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "axios": "^1.6.2",
  "vite": "^5.0.8"
}
```

## 🎯 Features

- ✅ Candidate information form with validation
- ✅ PDF resume upload (max 5MB)
- ✅ Video recording with live preview (max 90 seconds)
- ✅ MongoDB data storage
- ✅ Review page with resume download
- ✅ Video playback
- ✅ Bootstrap responsive design

## 🌐 Usage

1. Open `http://localhost:5173` in browser
2. Fill in candidate information and upload resume
3. Click "Next" to proceed to video recording
4. Allow camera/microphone permissions
5. Record introduction video (max 90 seconds)
6. Submit application
7. Review submitted information

## 🔧 Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check `.env` connection string

**Port Already in Use:**
```bash
# Kill port 5000 (Backend)
lsof -ti:5000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :5000   # Windows

# Kill port 5173 (Frontend)
lsof -ti:5173 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :5173   # Windows
```

**Camera Not Working:**
- Allow camera/microphone permissions in browser
- Use Chrome, Firefox, or Edge (recommended)
- Ensure using HTTPS or localhost

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

## 📄 License

MIT License