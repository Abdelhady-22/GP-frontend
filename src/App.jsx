import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Login from './components/Auth/Login';
import SignUp from './components/Auth/SignUp';
import ForgotPassword from './components/Auth/ForgotPassword';
import VerificationCode from './components/Auth/VerificationCode';
import ResetPassword from './components/Auth/ResetPassword';
import OnboardingFlow from './components/Onboarding/OnboardingFlow';
import Welcome from './components/Welcome/Welcome';
import Dashboard from './components/Dashboard/Dashboard';
import ChatInterface from './components/Chat/ChatInterface';
import Profile from './components/Profile/Profile';
import Settings from './components/Settings/Settings';
import TermsAndPolicies from './components/Legal/TermsAndPolicies';
import SymptomChecker from './components/MedicalTools/SymptomChecker';
import DrugInteractionChecker from './components/MedicalTools/DrugInteractionChecker';
import LabTestExplainer from './components/MedicalTools/LabTestExplainer';
import ResearchAssistant from './components/MedicalTools/ResearchAssistant';
import TextSummarizer from './components/MedicalTools/TextSummarizer';
import TextTranslator from './components/MedicalTools/TextTranslator';
import OCRScanner from './components/MedicalTools/OCRScanner';
import QAGenerator from './components/MedicalTools/QAGenerator';
import FileUpload from './components/MedicalTools/FileUpload';
import NotFound from './components/Utility/NotFound';
import Emergency from './components/Utility/Emergency';
import InsufficientInfo from './components/Utility/InsufficientInfo';
import ScreenNavigator from './components/Utility/ScreenNavigator';
import ChatHub from './components/Chat/ChatHub';
import { authAPI } from './services/api';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Footer from './components/Footer/Footer';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = authAPI.isAuthenticated();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Public Route Component
const PublicRoute = ({ children }) => {
  const isAuthenticated = authAPI.isAuthenticated();
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

// Animated Routes Component
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/onboarding" element={<OnboardingFlow />} />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <SignUp />
            </PublicRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />
        <Route
          path="/verification"
          element={
            <PublicRoute>
              <VerificationCode />
            </PublicRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicRoute>
              <ResetPassword />
            </PublicRoute>
          }
        />
        <Route path="/terms" element={<TermsAndPolicies />} />
        <Route path="/routes" element={<ScreenNavigator />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatHub />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/new"
          element={
            <ProtectedRoute>
              <ChatInterface />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:id"
          element={
            <ProtectedRoute>
              <ChatInterface />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/symptom-checker"
          element={
            <ProtectedRoute>
              <SymptomChecker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/drug-checker"
          element={
            <ProtectedRoute>
              <DrugInteractionChecker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lab-explainer"
          element={
            <ProtectedRoute>
              <LabTestExplainer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/research"
          element={
            <ProtectedRoute>
              <ResearchAssistant />
            </ProtectedRoute>
          }
        />
        <Route
          path="/summarize"
          element={
            <ProtectedRoute>
              <TextSummarizer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/translate"
          element={
            <ProtectedRoute>
              <TextTranslator />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ocr"
          element={
            <ProtectedRoute>
              <OCRScanner />
            </ProtectedRoute>
          }
        />
        <Route
          path="/qa-generator"
          element={
            <ProtectedRoute>
              <QAGenerator />
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <FileUpload />
            </ProtectedRoute>
          }
        />
        <Route
          path="/emergency"
          element={
            <ProtectedRoute>
              <Emergency />
            </ProtectedRoute>
          }
        />
        <Route
          path="/insufficient-info"
          element={
            <ProtectedRoute>
              <InsufficientInfo />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/welcome" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

function AppContent() {
  const location = useLocation();
  const hideFooterRoutes = ['/chat', '/research'];
  const shouldHideFooter = hideFooterRoutes.some(route => location.pathname.startsWith(route));

  return (
    <div className="App">
      <AnimatedRoutes />
      {!shouldHideFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <ToastProvider>
          <Router>

            <AppContent />
          </Router>
        </ToastProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;
