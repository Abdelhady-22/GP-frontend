# MAISYS - Medical AI System Frontend

A comprehensive medical education and guidance web application powered by AI, providing trusted health information, drug interaction checking, symptom assessment, lab test interpretation, and research paper analysis.

## Overview

MAISYS (Medical AI System) serves as an intelligent medical assistant helping users understand health information safely and clearly. The system is designed to be **educational, not diagnostic**, with a **safety-first approach** using **evidence-based information** from trusted medical sources.

> **Important Disclaimer**: MAISYS provides medical education only and does not diagnose, treat, or handle emergencies. Always consult healthcare professionals for medical decisions.

## Features

### Core Capabilities

- **Medical AI Chatbot** - Conversational assistant answering health-related questions with cited sources
- **Drug Interaction Checker** - Identify potential medication interactions and safety concerns
- **Symptom Checker** - Educational symptom assessment with urgency guidance
- **Lab Test Explainer** - Interpret laboratory results with detailed explanations
- **Research Paper Assistant** - Analyze, summarize, and translate medical research papers

### User Experience

- Bilingual support (English/Arabic with RTL)
- Dark/Light theme modes
- Responsive design for desktop and mobile
- Personalized health profiles
- Chat history management
- File upload support (PDF, images)

## Technology Stack

- **Framework**: React 18 with React Router v6
- **Styling**: CSS, Bootstrap 5
- **Animation**: Framer Motion
- **Internationalization**: i18next
- **HTTP Client**: Axios

## Getting Started

### Prerequisites

- Node.js 16 or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── Auth/           # Login, SignUp, Password Reset
│   ├── Chat/           # ChatInterface, ChatHub
│   ├── Dashboard/      # Main dashboard
│   ├── MedicalTools/   # SymptomChecker, DrugInteraction, LabTest, Research
│   ├── Profile/        # User profile management
│   ├── Settings/       # App settings
│   ├── Utility/        # NotFound, Emergency, Loading states
│   ├── Footer/         # App footer
│   └── Layout/         # Layout components
├── context/            # React Context providers
│   ├── LanguageContext.jsx
│   ├── ThemeContext.jsx
│   └── ToastContext.jsx
├── hooks/              # Custom React hooks
├── services/           # API and data services
│   ├── api.js          # API service layer with mock data
│   └── mockData.js     # Comprehensive mock data
├── utils/              # Utilities and helpers
├── App.jsx             # Main application component
└── App.css             # Global styles
```

## Mock Data Mode

This frontend is configured to work independently with comprehensive mock data. All features function without requiring a backend connection, making it ideal for:

- Development and prototyping
- UI/UX testing
- Demonstrations
- Offline usage

## Target Users

- **Patients** seeking health information understanding
- **Medical Students** needing study resources and research tools
- **Healthcare Professionals** requiring quick reference
- **Researchers** analyzing medical literature

## Safety Features

- Emergency detection with immediate alerts
- Medical disclaimers on all health-related content
- Pregnancy and age-specific warnings
- Source citations for all information
- Clear guidance on when to seek professional care

## Citations & Sources

Information provided is sourced from trusted medical authorities:
- FDA (Food and Drug Administration)
- MedlinePlus
- Mayo Clinic
- DrugBank
- PubMed

## License

This project is proprietary and confidential.

---

**MAISYS** - *Medical AI System for Trusted Health Guidance*
