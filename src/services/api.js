/**
 * MAISYS API Service Layer
 * Production-ready with Mock Data - No Backend Required
 */

import {
  mockUsers,
  mockChats,
  mockResearchChats,
  mockDrugInteractions,
  mockSymptomChecker,
  mockLabTests,
  mockResearchData,
  mockDashboardStats,
  delay,
  generateId,
  formatTimestamp
} from './mockData';

// ============================================
// SIMULATED NETWORK DELAY (realistic UX)
// ============================================
const MOCK_DELAY = {
  fast: 300,
  medium: 600,
  slow: 1000
};

// ============================================
// LOCAL STORAGE KEYS
// ============================================
const STORAGE_KEYS = {
  token: 'maisys_token',
  user: 'maisys_user',
  chats: 'maisys_chats',
  researchChats: 'maisys_research_chats'
};

// ============================================
// HELPER FUNCTIONS
// ============================================
const getStoredChats = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.chats);
    return stored ? JSON.parse(stored) : [...mockChats];
  } catch {
    return [...mockChats];
  }
};

const saveChats = (chats) => {
  localStorage.setItem(STORAGE_KEYS.chats, JSON.stringify(chats));
};

const getStoredResearchChats = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.researchChats);
    return stored ? JSON.parse(stored) : [...mockResearchChats];
  } catch {
    return [...mockResearchChats];
  }
};

const saveResearchChats = (chats) => {
  localStorage.setItem(STORAGE_KEYS.researchChats, JSON.stringify(chats));
};

// ============================================
// AI RESPONSE GENERATOR
// ============================================
const generateAIResponse = (userMessage) => {
  const messageLower = userMessage.toLowerCase();

  // Emergency detection
  const emergencyKeywords = ['heart attack', 'stroke', 'cannot breathe', 'severe bleeding', 'unconscious', 'suicide'];
  for (const keyword of emergencyKeywords) {
    if (messageLower.includes(keyword)) {
      return {
        content: `⚠️ **EMERGENCY ALERT**\n\nThis may be a medical emergency. Please:\n\n1. **Call emergency services (911) immediately**\n2. **Go to the nearest emergency room**\n3. **Do not wait for symptoms to improve**\n\nMAISYS is not designed for emergency situations. Please seek immediate professional medical care.`,
        confidence: 1.0,
        sources: ['Emergency Protocol'],
        isEmergency: true
      };
    }
  }

  // Topic-based responses
  if (messageLower.includes('diabetes') || messageLower.includes('blood sugar')) {
    return {
      content: `## Understanding Diabetes

Diabetes is a chronic condition affecting how your body processes blood sugar (glucose).

### Types of Diabetes
- **Type 1**: Autoimmune condition, usually diagnosed young
- **Type 2**: Most common, often related to lifestyle factors
- **Gestational**: Occurs during pregnancy

### Key Management Strategies
- Regular blood sugar monitoring
- Balanced diet with controlled carbohydrates
- Regular physical activity
- Medications as prescribed

### Warning Signs to Watch
- Excessive thirst and urination
- Unexplained weight changes
- Fatigue and blurred vision

⚠️ **When to See a Doctor**: If you experience persistent symptoms or difficulty managing blood sugar levels.

---
*Sources: American Diabetes Association, Mayo Clinic, CDC*`,
      confidence: 0.94,
      sources: ['American Diabetes Association', 'Mayo Clinic', 'CDC']
    };
  }

  if (messageLower.includes('headache') || messageLower.includes('migraine')) {
    return {
      content: `## Understanding Headaches

Headaches are one of the most common health complaints. Here's what you should know:

### Common Types
- **Tension headaches**: Dull, aching pain often related to stress
- **Migraines**: Intense, throbbing pain often with other symptoms
- **Cluster headaches**: Severe pain around one eye

### Self-Care Measures
- Rest in a quiet, dark room
- Stay hydrated
- Apply cold or warm compress
- Over-the-counter pain relievers (as directed)

### Prevention Tips
- Regular sleep schedule
- Stress management
- Identify and avoid triggers
- Stay hydrated

⚠️ **Seek Immediate Care If**: Sudden severe headache, headache with fever/stiff neck, headache after injury, or vision changes.

---
*Sources: Mayo Clinic, American Headache Society, MedlinePlus*`,
      confidence: 0.91,
      sources: ['Mayo Clinic', 'American Headache Society', 'MedlinePlus']
    };
  }

  if (messageLower.includes('covid') || messageLower.includes('coronavirus')) {
    return {
      content: `## COVID-19 Information

### Current Understanding
COVID-19 is caused by the SARS-CoV-2 coronavirus and can range from mild to severe.

### Common Symptoms
- Fever or chills
- Cough
- Fatigue
- Loss of taste or smell
- Difficulty breathing

### Prevention
- Stay up to date with vaccinations
- Good hand hygiene
- Respiratory etiquette
- Adequate ventilation

### When Testing is Recommended
- If you have symptoms
- After exposure to someone with COVID-19
- Before gatherings (especially with vulnerable people)

⚠️ **Seek Emergency Care If**: Difficulty breathing, persistent chest pain, confusion, or inability to stay awake.

---
*Sources: CDC, WHO, FDA*`,
      confidence: 0.93,
      sources: ['CDC', 'WHO', 'FDA']
    };
  }

  // Default response
  return {
    content: `## Medical Information

Thank you for your question. Here's some general guidance:

### General Health Advice
- Maintain a balanced diet rich in fruits, vegetables, and whole grains
- Exercise regularly (150 minutes moderate activity per week)
- Get adequate sleep (7-9 hours for adults)
- Stay hydrated
- Manage stress through healthy coping mechanisms

### Important Reminders
- Regular health check-ups are important
- Keep track of any symptoms or changes
- Maintain an updated list of medications

⚠️ **Note**: For specific medical concerns, please consult with a healthcare professional who can provide personalized advice based on your complete medical history.

---
*Sources: General medical guidelines - WHO, CDC, Mayo Clinic*

**Would you like more specific information about a particular health topic?**`,
    confidence: 0.85,
    sources: ['WHO', 'CDC', 'Mayo Clinic']
  };
};

// ============================================
// AUTH API (Mock Implementation)
// ============================================
export const authAPI = {
  signup: async (userData) => {
    await delay(MOCK_DELAY.medium);

    const newUser = {
      ...mockUsers.current,
      id: generateId(),
      firstName: userData.firstName || 'New',
      lastName: userData.lastName || 'User',
      email: userData.email,
      createdAt: formatTimestamp(),
      lastLogin: formatTimestamp()
    };

    const token = `mock_token_${generateId()}`;
    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(newUser));

    return { success: true, token, user: newUser };
  },

  login: async (credentials) => {
    await delay(MOCK_DELAY.medium);

    // Accept any credentials for mock mode
    const user = {
      ...mockUsers.current,
      email: credentials.email,
      lastLogin: formatTimestamp()
    };

    const token = `mock_token_${generateId()}`;
    localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));

    return { success: true, token, user };
  },

  forgotPassword: async (email) => {
    await delay(MOCK_DELAY.medium);
    return { success: true, message: 'Verification code sent to your email.' };
  },

  verifyCode: async (email, code) => {
    await delay(MOCK_DELAY.fast);
    // Accept any 4-digit code for mock mode
    return { success: true, resetToken: `reset_${generateId()}` };
  },

  resetPassword: async (email, resetToken, newPassword) => {
    await delay(MOCK_DELAY.medium);
    return { success: true, message: 'Password reset successfully.' };
  },

  resendCode: async (email) => {
    await delay(MOCK_DELAY.fast);
    return { success: true, message: 'New code sent.' };
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
  },

  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem(STORAGE_KEYS.user);
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem(STORAGE_KEYS.token);
  },

  getMe: async () => {
    await delay(MOCK_DELAY.fast);
    const user = authAPI.getCurrentUser() || mockUsers.current;
    return { success: true, user };
  },

  updateProfile: async (userData) => {
    await delay(MOCK_DELAY.medium);
    const currentUser = authAPI.getCurrentUser() || mockUsers.current;
    const updatedUser = { ...currentUser, ...userData };
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(updatedUser));
    return { success: true, user: updatedUser };
  },

  changePassword: async (passwordData) => {
    await delay(MOCK_DELAY.medium);
    return { success: true, message: 'Password changed successfully.' };
  },

  updateSettings: async (settingsData) => {
    await delay(MOCK_DELAY.fast);
    const currentUser = authAPI.getCurrentUser() || mockUsers.current;
    currentUser.settings = { ...currentUser.settings, ...settingsData };
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
    return { success: true, settings: currentUser.settings };
  },

  uploadProfilePhoto: async (formData) => {
    await delay(MOCK_DELAY.slow);
    // In mock mode, we can't actually store the image
    const currentUser = authAPI.getCurrentUser() || mockUsers.current;
    return { success: true, user: currentUser, message: 'Photo uploaded (mock mode)' };
  },

  deleteProfilePhoto: async () => {
    await delay(MOCK_DELAY.fast);
    const currentUser = authAPI.getCurrentUser() || mockUsers.current;
    currentUser.profilePhoto = null;
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
    return { success: true, user: currentUser };
  }
};

// ============================================
// CHAT API (Mock Implementation)
// ============================================
export const chatAPI = {
  getChatHistory: async () => {
    await delay(MOCK_DELAY.fast);
    const chats = getStoredChats();
    return { success: true, chats };
  },

  getConversation: async (chatId) => {
    await delay(MOCK_DELAY.fast);
    const chats = getStoredChats();
    const chat = chats.find(c => c.id === chatId);
    return { success: true, chat: chat || null };
  },

  sendMessage: async (message, chatId = null) => {
    await delay(MOCK_DELAY.slow);

    const chats = getStoredChats();
    let chat;

    if (chatId) {
      chat = chats.find(c => c.id === chatId);
    }

    if (!chat) {
      chat = {
        id: chatId || generateId(),
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
        type: 'medical',
        createdAt: formatTimestamp(),
        updatedAt: formatTimestamp(),
        messages: []
      };
      chats.unshift(chat);
    }

    // Add user message
    const userMessage = {
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: formatTimestamp()
    };
    chat.messages.push(userMessage);

    // Generate AI response
    const aiResponseData = generateAIResponse(message);
    const aiMessage = {
      id: generateId(),
      role: 'assistant',
      content: aiResponseData.content,
      timestamp: formatTimestamp(),
      confidence: aiResponseData.confidence,
      sources: aiResponseData.sources
    };
    chat.messages.push(aiMessage);

    chat.updatedAt = formatTimestamp();
    saveChats(chats);

    return {
      success: true,
      chat,
      message: aiMessage,
      isEmergency: aiResponseData.isEmergency || false
    };
  },

  createNewChat: async (data = {}) => {
    await delay(MOCK_DELAY.fast);

    const newChat = {
      id: generateId(),
      title: data.title || 'New Conversation',
      type: data.type || 'medical',
      createdAt: formatTimestamp(),
      updatedAt: formatTimestamp(),
      messages: []
    };

    const chats = getStoredChats();
    chats.unshift(newChat);
    saveChats(chats);

    return { success: true, chat: newChat };
  },

  deleteConversation: async (chatId) => {
    await delay(MOCK_DELAY.fast);

    let chats = getStoredChats();
    chats = chats.filter(c => c.id !== chatId);
    saveChats(chats);

    return { success: true, message: 'Chat deleted.' };
  },

  renameConversation: async (chatId, title) => {
    await delay(MOCK_DELAY.fast);

    const chats = getStoredChats();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.title = title;
      saveChats(chats);
    }

    return { success: true };
  }
};

// ============================================
// RESEARCH CHAT API (Mock Implementation)
// ============================================
export const researchChatAPI = {
  getChatHistory: async () => {
    await delay(MOCK_DELAY.fast);
    const chats = getStoredResearchChats();
    return { success: true, chats };
  },

  getConversation: async (chatId) => {
    await delay(MOCK_DELAY.fast);
    const chats = getStoredResearchChats();
    const chat = chats.find(c => c.id === chatId);
    return { success: true, chat: chat || null };
  },

  sendMessage: async (message, chatId, context) => {
    await delay(MOCK_DELAY.slow);

    const chats = getStoredResearchChats();
    let chat = chats.find(c => c.id === chatId);

    if (!chat) {
      chat = {
        id: chatId || generateId(),
        title: 'Research Session',
        createdAt: formatTimestamp(),
        updatedAt: formatTimestamp(),
        messages: []
      };
      chats.unshift(chat);
    }

    const userMsg = {
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: formatTimestamp()
    };
    chat.messages.push(userMsg);

    const aiMsg = {
      id: generateId(),
      role: 'assistant',
      content: `Based on the research context, here are my findings:\n\n${message.includes('?') ? 'This is an excellent research question. ' : ''}The analysis of the paper content suggests several key points that align with current medical literature. For more detailed analysis, please use the specialized tools available in the sidebar.\n\n*This response is based on the uploaded research materials.*`,
      timestamp: formatTimestamp(),
      confidence: 0.88,
      sources: ['Uploaded Research Paper']
    };
    chat.messages.push(aiMsg);

    chat.updatedAt = formatTimestamp();
    saveResearchChats(chats);

    return { success: true, chat, message: aiMsg };
  },

  createNewChat: async (data = {}) => {
    await delay(MOCK_DELAY.fast);

    const newChat = {
      id: generateId(),
      title: data.title || 'Research Session',
      createdAt: formatTimestamp(),
      updatedAt: formatTimestamp(),
      paperData: data.paperData || null,
      messages: []
    };

    const chats = getStoredResearchChats();
    chats.unshift(newChat);
    saveResearchChats(chats);

    return { success: true, chat: newChat };
  },

  renameConversation: async (chatId, title) => {
    await delay(MOCK_DELAY.fast);

    const chats = getStoredResearchChats();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.title = title;
      saveResearchChats(chats);
    }

    return { success: true };
  },

  analyzeImage: async (formData, chatId) => {
    await delay(MOCK_DELAY.slow);

    return {
      success: true,
      text: 'Sample extracted text from the uploaded image. In production, this would contain the actual OCR results from the document.',
      confidence: 0.92
    };
  },

  saveOcrData: async (chatId, ocrData) => {
    await delay(MOCK_DELAY.fast);
    return { success: true };
  },

  saveSummary: async (chatId, summary) => {
    await delay(MOCK_DELAY.fast);
    return { success: true };
  },

  saveTranslation: async (chatId, translation, targetLanguage) => {
    await delay(MOCK_DELAY.fast);
    return { success: true };
  },

  saveQA: async (chatId, questions) => {
    await delay(MOCK_DELAY.fast);
    return { success: true };
  },

  deleteConversation: async (chatId) => {
    await delay(MOCK_DELAY.fast);

    let chats = getStoredResearchChats();
    chats = chats.filter(c => c.id !== chatId);
    saveResearchChats(chats);

    return { success: true };
  }
};

// ============================================
// OCR API (Mock Implementation)
// ============================================
export const ocrAPI = {
  extractText: async (formData) => {
    await delay(MOCK_DELAY.slow);

    // Mock OCR response
    return {
      ParsedResults: [{
        ParsedText: `LABORATORY REPORT
Patient: Sample Patient
Date: ${new Date().toLocaleDateString()}

TEST RESULTS:
--------------
Glucose (Fasting): 95 mg/dL (Normal: 70-100)
Hemoglobin: 14.2 g/dL (Normal: 12.0-17.5)
Total Cholesterol: 185 mg/dL (Normal: <200)
Creatinine: 0.9 mg/dL (Normal: 0.6-1.3)

All results within normal ranges.

Note: This is sample OCR text for demonstration purposes.`,
        FileParseExitCode: 1
      }],
      IsErroredOnProcessing: false,
      OCRExitCode: 1
    };
  }
};

// ============================================
// MEDICAL TOOLS API (Mock Implementation)
// ============================================
export const toolsAPI = {
  getDashboardStats: async () => {
    await delay(MOCK_DELAY.fast);
    return { success: true, stats: mockDashboardStats };
  },

  runSymptomCheck: async (data) => {
    await delay(MOCK_DELAY.slow);
    const result = mockSymptomChecker.assessSymptoms(data);
    return { success: true, result };
  },

  checkDrugInteractions: async (medications) => {
    await delay(MOCK_DELAY.medium);
    const result = mockDrugInteractions.getInteractionResult(medications);
    return { success: true, result };
  },

  explainLabResult: async (data) => {
    await delay(MOCK_DELAY.medium);
    const result = mockLabTests.interpretResult(data.testName, data.value, data.unit);
    return { success: true, result };
  },

  searchResearch: async (query) => {
    await delay(MOCK_DELAY.medium);

    // Return sample papers matching query
    const papers = mockResearchData.samplePapers.filter(p =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.keywords.some(k => k.toLowerCase().includes(query.toLowerCase()))
    );

    return {
      success: true,
      papers: papers.length > 0 ? papers : mockResearchData.samplePapers
    };
  },

  uploadPaper: async (formData) => {
    await delay(MOCK_DELAY.slow);

    return {
      success: true,
      paper: {
        id: generateId(),
        title: 'Uploaded Research Paper',
        text: 'Sample extracted text from uploaded paper...',
        uploadedAt: formatTimestamp()
      }
    };
  },

  getPaper: async (paperId) => {
    await delay(MOCK_DELAY.fast);
    const paper = mockResearchData.samplePapers.find(p => p.id === paperId);
    return { success: true, paper: paper || mockResearchData.samplePapers[0] };
  },

  summarizePaper: async (paperId, text = null) => {
    await delay(MOCK_DELAY.slow);
    const summary = mockResearchData.generateSummary(text);
    return { success: true, summary };
  },

  translatePaper: async (paperId, targetLang, text = null) => {
    await delay(MOCK_DELAY.slow);
    const translation = mockResearchData.translateText(text, targetLang);
    return { success: true, translation, targetLanguage: targetLang };
  },

  generateQA: async (paperId, text = null) => {
    await delay(MOCK_DELAY.slow);
    const questions = mockResearchData.generateQuestions(text);
    return { success: true, questions };
  }
};

// ============================================
// DEFAULT EXPORT
// ============================================
const api = {
  auth: authAPI,
  chat: chatAPI,
  researchChat: researchChatAPI,
  ocr: ocrAPI,
  tools: toolsAPI
};

export default api;