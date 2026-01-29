# ClaimAI - AI-Powered Insurance Claims Assistant

ClaimAI is a full-stack application that uses AI to help users understand their insurance policies, predict claim approvals, and navigate the claims process.

## 🚀 Features (Phase 1 - Foundation)

- ✅ **User Authentication** - Register/Login with JWT
- ✅ **Unique Insurance ID** - Auto-generated CLAIM-XXXXXX format
- ✅ **User Profile** - Store age, gender, income, language, medical history
- ✅ **Document Upload** - PDF/image upload with drag-drop
- ✅ **OCR Processing** - Extract text from documents using Tesseract.js
- ✅ **Database Models** - Users, Policies, Claims, GovtSchemes, ChatLogs

## 🛠️ Tech Stack

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- Multer (file uploads)
- Tesseract.js (OCR)

### Frontend
- React 18 + Vite
- React Router
- Axios
- React Dropzone
- React Hot Toast

## 📁 Project Structure

```
ClaimAI/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   ├── userController.js     # User management
│   │   └── documentController.js # Doc upload + OCR
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification
│   ├── models/
│   │   ├── User.js
│   │   ├── InsuranceCompany.js
│   │   ├── Policy.js
│   │   ├── UserPolicy.js
│   │   ├── Claim.js
│   │   ├── GovtScheme.js
│   │   ├── ChatLog.js
│   │   └── Document.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── documentRoutes.js
│   ├── utils/
│   │   ├── generateInsuranceId.js
│   │   └── ocrProcessor.js
│   ├── uploads/                  # Uploaded files
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx
    │   │   ├── Layout.css
    │   │   ├── Navbar.jsx
    │   │   └── Navbar.css
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Documents.jsx
    │   │   └── *.css
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── App.css
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone and Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/claimai
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
```

### 3. Start MongoDB

Make sure MongoDB is running locally, or update `MONGODB_URI` with your Atlas connection string.

### 4. Run the Application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get user profile |
| PUT | `/api/auth/profile` | Update profile |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload document |
| POST | `/api/documents/:id/ocr` | Process OCR |
| GET | `/api/documents` | List documents |
| GET | `/api/documents/:id` | Get document |
| DELETE | `/api/documents/:id` | Delete document |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List users |
| POST | `/api/users/medical-history` | Add medical history |
| DELETE | `/api/users/medical-history/:id` | Remove entry |

## ⚠️ Disclaimer

> ClaimAI provides AI-assisted guidance only. This is NOT financial or legal advice. Always verify with your insurance provider before making decisions.

## 📅 Upcoming Phases

- **Phase 2**: Policy Understanding Engine (PDF → JSON)
- **Phase 3**: Insurance Recommendation AI
- **Phase 4**: Claim Probability Predictor
- **Phase 5**: Pre-Treatment Analyzer
- **Phase 6**: Government Scheme Assistant
- **Phase 7**: AI Chatbot

## 📝 License

MIT License
