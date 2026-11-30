# SakhiSetu

**Your Voice. Your Opportunities. Your Empowerment.**

SakhiSetu is a voice-first, multilingual Generative AI web application designed to help women in India discover verified government welfare schemes, check eligibility, explore skill and entrepreneurship opportunities, and understand official documents by speaking naturally—including code-mixed Indian languages such as **Tanglish** and **Hinglish**, as well as **Tamil**, **Hindi**, and **English**.

Built with **React, TypeScript, Vite, Tailwind CSS, Lucide Icons, and Firebase** (**Firebase AI Logic Hybrid On-Device + Cloud**, **Firebase App Check**, **Firebase Authentication**, **Cloud Firestore**, **Firebase Remote Config**, and **Firebase Hosting**).

---

## Key Features

- **Voice-First Multilingual AI Assistant (`/assistant`)**:
  - Uses **Firebase AI Logic** (`firebase/ai`) with hybrid `InferenceMode.PREFER_ON_DEVICE` (Chrome Desktop Gemini Nano via Prompt API) and automatic Cloud Gemini fallback (`gemini-3.5-flash-lite` by default, configurable via Remote Config).
  - Supports **English, Tamil, Hindi, Tanglish, and Hinglish** with natural code-mixed responses.
  - Web Speech API voice dictation (`SpeechRecognition`) with microphone permission handling, `SpeechSynthesis` audio playback + Stop control, and full text-input fallback for unsupported browsers.
  - Displays `On-Device (Gemini Nano)` vs. `Cloud Inference` badge **only** when reliably reported by `result.response.inferenceSource`.
- **Curated Government Welfare Schemes (`/schemes`, `/schemes/:id`)**:
  - Verified dataset of real Indian government programs (PM MUDRA Yojana, Stand-Up India, DAY-NRLM, Lakhpati Didi, PM Vishwakarma, PMKVY 4.0, Mahila Samman Savings Certificate, Sukanya Samriddhi Yojana, PMMVY, AICTE Pragati Scholarship, Sakhi One Stop Centre, Namo Drone Didi).
  - Separates curated official portal data & `lastVerified` dates from AI-generated explanations.
- **AI Eligibility Assistant (`/eligibility`)**:
  - Collects only minimal context (age bracket, rural/urban area, goal, plain-language situation) without asking for Aadhaar numbers, OTPs, or bank credentials.
  - Highlights matching schemes, checks to confirm, missing details, required documents, and official links—never guarantees qualification or submits applications automatically.
- **AI Document Explainer (`/documents`)**:
  - Accepts PDF, PNG, JPG/JPEG, WebP, or TXT files (validated for file type & 10 MB size limit).
  - Processes files privately through Firebase AI Logic multimodal/text inference without publishing documents publicly.
- **Opportunities Discovery (`/opportunities`)**:
  - Curated directory of official skill development, entrepreneurship, scholarship, training, and employment portals (NSDC Skill India Digital Hub, WEP NITI Aayog, Udyam, NSP, RSETI, NCS, SWAYAM, JanSamarth).
- **Personal Dashboard, History & Saved Items (`/dashboard`, `/history`, `/saved`, `/profile`, `/settings`)**:
  - Private per-user conversations, saved schemes, and preferences persisted in **Cloud Firestore** with strict owner-only security rules.
  - Limited Demo Mode lets visitors explore without registering, while saving history requires signing in with Google or Email/Password.

---

## Architecture Overview

```text
React + Vite + TypeScript UI
 ├── AuthContext        ──▶ Firebase Authentication (Google + Email/Password)
 ├── AppContext         ──▶ Firebase Remote Config (prompt version, model, flags)
 │                      ──▶ Cloud Firestore (users, conversations, messages, savedSchemes, userPreferences)
 ├── firebaseAI service ──▶ Firebase AI Logic (GoogleAIBackend + HybridParams)
 │                           ├── On-Device: Chrome Built-in AI (Gemini Nano / LanguageModel API)
 │                           └── Cloud Fallback: Gemini Developer API (via Firebase AI Logic)
 ├── speech service     ──▶ Browser Web Speech API (SpeechRecognition + SpeechSynthesis)
 └── firebase.ts        ──▶ Firebase App Check (reCAPTCHA Enterprise + localhost Debug Token)
```

---

## Prerequisites

- **Node.js** 18+ (tested with Node 24) and npm
- A **Firebase project** on the Firebase Console
- For local **on-device Gemini Nano** testing: **Chrome Desktop v139+** with Built-in AI / Prompt API enabled

---

## Installation & Local Setup

1. **Clone and install dependencies**:
   ```bash
   git clone <your-repo-url>
   cd sakhisetu
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `.env.local` with your Firebase Web App credentials from **Firebase Console → Project Settings → Your apps**. Never commit `.env` or `.env.local` to GitHub.

   | Variable | Description |
   | --- | --- |
   | `VITE_FIREBASE_API_KEY` | Firebase Web API key |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `<project-id>.firebaseapp.com` |
   | `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID |
   | `VITE_FIREBASE_STORAGE_BUCKET` | `<project-id>.firebasestorage.app` |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID |
   | `VITE_FIREBASE_APP_ID` | Firebase Web App ID |
   | `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` | reCAPTCHA Enterprise site key for App Check |
   | `VITE_APPCHECK_DEBUG_TOKEN` | Set `true` for localhost debug token generation (never enable in production) |
   | `VITE_AI_CLOUD_MODEL` | Default cloud fallback model (e.g., `gemini-3.5-flash-lite`) |
   | `VITE_ENABLE_CLOUD_FALLBACK` | `true` or `false` |

3. **Run locally**:
   ```bash
   npm run dev
   ```

---

## Firebase Console & CLI Setup Instructions

### 1. Provision Firebase AI Logic (Mandatory)
Run the Firebase CLI inside the project directory to enable the Gemini Developer API for Firebase AI Logic:
```bash
npx firebase-tools login
npx firebase-tools use --add
npx firebase-tools init ailogic
```
> Without `init ailogic` (or enabling the Gemini Developer API in Firebase Console → Build → AI Logic), cloud fallback calls return `PERMISSION_DENIED`.

### 2. Enable Chrome On-Device Gemini Nano (Optional Local Hybrid Testing)
1. Use **Chrome Desktop** (v139+).
2. Open `chrome://flags/#optimization-guide-on-device-model` and set to **Enabled BypassPerfRequirement**.
3. Open `chrome://flags/#prompt-api-for-gemini-nano` and set to **Enabled**.
4. Restart Chrome, open SakhiSetu **Assistant** or **Settings**, and click **Initialize On-Device Gemini Nano** to download/warm up the local model.

### 3. Configure Firebase App Check (Mandatory)
1. In **Google Cloud / Firebase Console → Security → App Check**:
   - Register your Web app with **reCAPTCHA Enterprise** and copy the Site Key into `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` in `.env.local`.
2. **Local Development Debug Token**:
   - Keep `VITE_APPCHECK_DEBUG_TOKEN=true` in `.env.local`.
   - Start `npm run dev` and open Browser DevTools Console.
   - Copy the logged UUID: `AppCheck debug token: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"`.
   - In **Firebase Console → App Check → Apps → Manage debug tokens**, register that UUID.
3. **Enforce App Check**:
   - Once verified in localhost and production, enforce App Check for **Firebase AI Logic** and **Cloud Firestore** in the Firebase Console.
   - **Never commit debug tokens or `.env.local` to GitHub.**

### 4. Configure Authentication
- In **Firebase Console → Authentication → Sign-in method**, enable:
  - **Email/Password**
  - **Google**
- Under **Authentication → Settings → Authorized domains**, ensure `localhost` (without protocol or port) and your `.web.app` / `.firebaseapp.com` domains are listed.

### 5. Deploy Firestore Rules, Indexes & Remote Config
```bash
npx firebase-tools deploy --only firestore:rules,firestore:indexes,remoteconfig
```

### 6. Deploy to Firebase Hosting
```bash
npm run build
npx firebase-tools deploy --only hosting
```

---

## Testing

Run the automated test suite and production type-check + build:
```bash
npm test
npm run lint
npm run build
```

---

## Demo Walkthrough

1. Open `/` (Landing Page) and click **Explore Limited Demo** (or register/sign in with Google or Email).
2. Switch language in the top navbar to **Tanglish** or **Hinglish**.
3. Navigate to **AI Assistant**, click **Speak** (or type `"Enakku government scheme edhavadhu available ah irukka? Naan small business start panna poren."`), and verify the real Firebase AI Logic response + inference badge (`On-Device` or `Cloud Inference`) + **Listen** playback.
4. Explore **Government Schemes**, open **PM MUDRA Yojana**, and bookmark it (requires sign-in).
5. Try **Eligibility Checker** and **Document Assistant** (upload a sample `.txt`, `.png`, or `.pdf` notice).
6. Check **Settings** to inspect Remote Config, App Check status, and Chrome Gemini Nano readiness.

---

## Screenshots

> Add screenshots of the deployed app in `docs/screenshots/` before submitting to Devpost/GitHub:
> - `landing.png` — SakhiSetu Landing Page
> - `assistant-tanglish.png` — Voice-first Assistant responding in Tanglish with inference badge
> - `schemes.png` — Verified Government Schemes Directory
> - `documents.png` — AI Document Explainer

---

## License

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE).
