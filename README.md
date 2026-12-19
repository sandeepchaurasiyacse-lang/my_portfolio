# Sandeep Chaurasiya | Professional Blue Portfolio

A responsive React + Vite developer portfolio with an interactive skills dashboard, expandable project case studies, GitHub public repository/activity feed, dark/light mode, real-time verified contact form, and Vercel Analytics.

## Included features

1. **Project case studies**: expandable problem, approach, features, architecture and learning sections for TruthLens and File Tracking System.
2. **Dark/light theme**: switch in the header; preference is stored in browser local storage.
3. **Verified contact form**: validated React form with 6-digit OTP verification ensuring only real, active email addresses can message Sandeep. Automatically remembers previously verified senders so returning users don't need a 2nd OTP.
4. **GitHub integration**: loads the six recently updated public repositories and up to five recent public events from the GitHub REST API.
5. **Skills dashboard**: filterable categories across languages, frontend, backend, databases, and developer tools.
6. **Analytics**: Vercel Analytics page-view tracking plus custom events for resume downloads, project demos, repository clicks, and contact submissions.

## Requirements

- Node.js 20.19+ or 22.12+
- Python 3.10+
- SMTP credentials for contact-form email delivery (e.g. Gmail App Password)
- A Vercel account for analytics (optional; analytics is enabled after deployment)

## 1. Run the React website locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Vite runs at `http://localhost:5173`. The portfolio layout, theme switcher, case studies, skills filters and public GitHub data work without the Django API. The contact form requires the backend.

## 2. Run the Django API locally

Open a second terminal:

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and set:

- `SECRET_KEY`: a long random Django secret.
- `FRONTEND_ORIGINS`: `http://localhost:5173,http://127.0.0.1:5173` while developing locally.
- SMTP values: configure a sender account and app password. For Gmail, use a Google App Password with 2-Step Verification, not your regular account password.
- `CONTACT_RECEIVER`: the inbox that should receive enquiries (`sandeepchaurasiyacse@gmail.com`).

Then run:

```bash
python manage.py migrate
python manage.py runserver 8000
```

Check `http://127.0.0.1:8000/api/health/`. Keep the React `.env.local` value as `VITE_API_BASE_URL=http://127.0.0.1:8000`.

## 3. Deploy the backend (Render example)

Create a new **Web Service** from this repository and set:

- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt && python manage.py migrate`
- Start Command: `gunicorn config.wsgi:application`

Add the environment variables from `backend/.env.example` in the Render dashboard. Set `DEBUG=False`, a strong `SECRET_KEY`, the backend hostname in `ALLOWED_HOSTS`, and your final Vercel URL in `FRONTEND_ORIGINS`. Add your SMTP credentials as Render environment variables, never to GitHub.

After deploy, confirm `https://YOUR-BACKEND.onrender.com/api/health/` returns `{"status":"ok",...}`.

## 4. Deploy the frontend (Vercel)

Import this repository into Vercel. Set the project root to the repository root and framework preset to **Vite**. Add this environment variable:

```text
VITE_API_BASE_URL=https://YOUR-BACKEND.onrender.com
```

Deploy, then add the exact Vercel website origin to the backend's `FRONTEND_ORIGINS` environment variable (for example `https://your-portfolio.vercel.app`) and redeploy/restart the backend. Vercel Analytics will collect page views after deployment. Custom events are tracked with `track()`.

## API endpoints

- `GET /` and `GET /api/`: API status and documentation.
- `GET /api/health/`: health check.
- `POST /api/contact/`:
  - **Step 1 (Send OTP on first inquiry)**: `{ "name": "...", "email": "...", "subject": "...", "message": "..." }` -> returns `{ "otp_required": true, "email": "..." }`. Dispatches a 6-digit OTP to verify the inbox actually exists. Blocks disposable/fake domains.
  - **Step 2 (Verify OTP & forward to Sandeep)**: `{ "action": "verify_otp", "email": "...", "otp": "123456" }` -> verifies the code, delivers the email to `sandeepchaurasiyacse@gmail.com`, stores the email in `VerifiedEmail` model, and returns `{ "sent": true, "verified": true }`.
  - **Subsequent Messages (Same Email)**: Once verified, the backend recognizes the email and delivers the message directly without asking for an OTP again (`{ "sent": true, "already_verified": true }`).
  - **Resend Code**: `{ "action": "resend_otp", "email": "..." }` -> sends a fresh code.
  - *Dev note*: When `DEBUG=True`, the 6-digit code is logged directly to the server terminal console for testing.

The API includes basic per-IP in-memory rate limiting.

## Important security notes

- Never put SMTP passwords or Django `SECRET_KEY` in any `VITE_` variable. Vite variables are shipped to the browser.
- Do not commit `.env`, `.env.local` or `backend/.env`.
- GitHub data comes from public unauthenticated endpoints; requests may be rate-limited. No private repositories or private contribution data are accessed.
- Contact form email delivery only works after SMTP is configured. The direct `mailto:` links are kept as a fallback.

## Project structure

```text
sandeep-professional-blue-portfolio/
├── public/Sandeep_Chaurasiya_Resume.pdf
├── src/main.jsx
├── src/styles.css
├── backend/
│   ├── api/
│   │   ├── models.py
│   │   └── views.py
│   ├── config/settings.py
│   ├── config/urls.py
│   ├── manage.py
│   └── requirements.txt
├── package.json
└── README.md
```
