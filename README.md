# Smart Grievance Redressal (MERN + Python AI Microservice)

This is a ready-to-run MVP that demonstrates:
- Citizen raises complaint in Tamil/English/Telugu
- AI microservice detects language (langdetect), predicts category (TF-IDF + LogisticRegression), assigns dept + priority
- Node.js backend stores complaint in MongoDB, generates Ticket ID, provides tracking
- Officer views only their department complaints and updates status
- Admin sees dashboard stats + can create departments
- Simple multilingual rule-based chatbot

## Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB running locally

## 1) Start AI service
```bash
cd ai-service
python -m venv venv
# Windows:
venv\Scripts\activate
# mac/linux:
# source venv/bin/activate

pip install fastapi uvicorn scikit-learn joblib pandas langdetect
python train.py
uvicorn app:app --reload --port 8000
```

Check:
- http://127.0.0.1:8000/health

## 2) Start backend
```bash
cd server
npm install
npm run dev
```

Check:
- http://127.0.0.1:5000/health

## 3) Start frontend
```bash
cd client
npm install
npm run dev
```

Open the Vite URL (usually http://localhost:5173)

## Demo setup steps
1. Register an **admin** user (role = admin), login.
2. Create these departments (exact names match AI output):
   - Road Department
   - Water Department
   - Electricity (EB)
   - Sanitation
   - Streetlight
   - Drainage
3. Register an **officer** user (role officer), then assign officer to a department:
   - Use API: `POST /departments/:deptId/assign/:officerId`
4. Register a **citizen** user, login, raise complaint:
   - Tamil sample: `எங்க வீட்டுக்கு முன் பெரிய தண்ணீர் லீக்`

## Notes
- Translation is mocked (kept as-is). You can replace mock translate functions in `ai-service/app.py`
  with LibreTranslate/Google later.
- Voice input is not included in this MVP. Can be added with Web Speech API on frontend.

