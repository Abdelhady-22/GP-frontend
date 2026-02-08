/**
 * MAISYS Mock Data Service
 * Provides comprehensive mock data for all features without backend dependency
 */

// ============================================
// USER DATA
// ============================================
export const mockUsers = {
    current: {
        id: 'user_001',
        firstName: 'Ahmed',
        lastName: 'Hassan',
        email: 'ahmed.hassan@example.com',
        phone: '+20 100 123 4567',
        specialty: 'General Practitioner',
        bio: 'Healthcare professional with 10+ years of experience in family medicine.',
        bloodType: 'A+',
        age: 35,
        gender: 'Male',
        profilePhoto: null,
        createdAt: '2024-01-15T10:30:00Z',
        lastLogin: new Date().toISOString(),
        settings: {
            language: 'en',
            theme: 'light',
            emailNotifications: true,
            chatHistory: true,
            aiSuggestions: true
        },
        medicalProfile: {
            diabetes: false,
            hypertension: false,
            pregnant: false,
            chronicDiseases: [],
            currentMedications: []
        },
        stats: {
            totalChats: 24,
            messagesSent: 156,
            researchPapers: 8
        }
    }
};

// ============================================
// CHAT DATA
// ============================================
export const mockChats = [
    {
        id: 'chat_001',
        title: 'Hypertension Management',
        type: 'medical',
        createdAt: '2024-02-01T09:00:00Z',
        updatedAt: '2024-02-01T09:45:00Z',
        messages: [
            {
                id: 'msg_001',
                role: 'user',
                content: 'What are the recommended lifestyle changes for managing hypertension?',
                timestamp: '2024-02-01T09:00:00Z'
            },
            {
                id: 'msg_002',
                role: 'assistant',
                content: `## Lifestyle Changes for Hypertension Management

Managing high blood pressure effectively often starts with lifestyle modifications. Here are the key recommended changes:

### Diet Modifications
- **DASH Diet**: Follow the Dietary Approaches to Stop Hypertension eating plan
- **Reduce sodium intake**: Aim for less than 2,300 mg per day
- **Increase potassium-rich foods**: Bananas, potatoes, spinach
- **Limit alcohol**: No more than 1-2 drinks per day

### Physical Activity
- **Regular exercise**: 150 minutes of moderate aerobic activity per week
- **Strength training**: 2-3 sessions per week
- **Consistency is key**: Daily movement is beneficial

### Weight Management
- Losing even 5-10 pounds can significantly reduce blood pressure
- BMI goal: 18.5-24.9

### Stress Management
- Practice relaxation techniques
- Adequate sleep (7-8 hours)
- Mindfulness and meditation

### Additional Recommendations
- **Quit smoking**: Smoking raises blood pressure and damages arteries
- **Monitor regularly**: Keep track of your readings at home

⚠️ **When to See a Doctor**: If your blood pressure remains above 130/80 mmHg despite lifestyle changes, consult your healthcare provider for medication options.

---
*Sources: American Heart Association, Mayo Clinic, FDA Guidelines*`,
                timestamp: '2024-02-01T09:00:30Z',
                confidence: 0.95,
                sources: ['American Heart Association', 'Mayo Clinic', 'FDA']
            }
        ]
    },
    {
        id: 'chat_002',
        title: 'Diabetes Medication Questions',
        type: 'medical',
        createdAt: '2024-01-28T14:30:00Z',
        updatedAt: '2024-01-28T15:00:00Z',
        messages: [
            {
                id: 'msg_003',
                role: 'user',
                content: 'Can you explain how Metformin works for type 2 diabetes?',
                timestamp: '2024-01-28T14:30:00Z'
            },
            {
                id: 'msg_004',
                role: 'assistant',
                content: `## How Metformin Works

Metformin is a first-line medication for type 2 diabetes. Here's how it helps manage blood sugar:

### Primary Mechanisms

1. **Reduces Liver Glucose Production**
   - Decreases gluconeogenesis (making new glucose)
   - Lowers fasting blood sugar levels

2. **Improves Insulin Sensitivity**
   - Helps cells respond better to insulin
   - Improves glucose uptake in muscles

3. **Slows Glucose Absorption**
   - Delays intestinal glucose absorption
   - Reduces post-meal blood sugar spikes

### Key Benefits
- ✓ Does not cause weight gain
- ✓ Low risk of hypoglycemia when used alone
- ✓ May have cardiovascular benefits
- ✓ Well-established safety profile

### Common Side Effects
- Gastrointestinal issues (nausea, diarrhea)
- Usually improve with time
- Take with food to minimize

⚠️ **Important**: Always take as prescribed by your healthcare provider. Report any unusual symptoms.

---
*Sources: DrugBank, FDA Drug Information, MedlinePlus*`,
                timestamp: '2024-01-28T14:30:45Z',
                confidence: 0.92,
                sources: ['DrugBank', 'FDA', 'MedlinePlus']
            }
        ]
    },
    {
        id: 'chat_003',
        title: 'Vitamin D Deficiency',
        type: 'medical',
        createdAt: '2024-01-25T11:00:00Z',
        updatedAt: '2024-01-25T11:30:00Z',
        messages: []
    }
];

// ============================================
// RESEARCH CHAT DATA
// ============================================
export const mockResearchChats = [
    {
        id: 'research_001',
        title: 'COVID-19 Vaccine Efficacy Study',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T12:00:00Z',
        paperData: {
            title: 'Long-term Efficacy of mRNA COVID-19 Vaccines',
            authors: 'Smith et al.',
            journal: 'Journal of Medical Research',
            year: 2024
        },
        messages: []
    }
];

// ============================================
// DRUG INTERACTION DATA
// ============================================
export const mockDrugInteractions = {
    commonDrugs: [
        'Aspirin', 'Ibuprofen', 'Acetaminophen', 'Metformin', 'Lisinopril',
        'Amlodipine', 'Atorvastatin', 'Omeprazole', 'Metoprolol', 'Losartan',
        'Warfarin', 'Clopidogrel', 'Levothyroxine', 'Gabapentin', 'Sertraline'
    ],

    getInteractionResult: (medications) => {
        const interactions = [];
        const normalizedMeds = medications.map(m => m.toLowerCase().trim());

        // Aspirin + Ibuprofen interaction
        if (normalizedMeds.includes('aspirin') && normalizedMeds.includes('ibuprofen')) {
            interactions.push({
                drug1: 'Aspirin',
                drug2: 'Ibuprofen',
                severity: 'moderate',
                description: 'Ibuprofen may reduce the antiplatelet effect of aspirin when taken together.',
                mechanism: 'Competitive inhibition at COX-1 binding site',
                recommendation: 'If both are needed, take aspirin at least 30 minutes before ibuprofen.',
                evidence: 'Clinical studies and FDA warnings',
                population: 'Increased risk in patients using aspirin for cardiovascular protection'
            });
        }

        // Warfarin + Aspirin interaction
        if (normalizedMeds.includes('warfarin') && normalizedMeds.includes('aspirin')) {
            interactions.push({
                drug1: 'Warfarin',
                drug2: 'Aspirin',
                severity: 'high',
                description: 'Increased risk of bleeding when both anticoagulant and antiplatelet are used together.',
                mechanism: 'Additive effect on blood clotting mechanisms',
                recommendation: 'Use combination only under close medical supervision with regular INR monitoring.',
                evidence: 'Multiple clinical trials and FDA warnings',
                population: 'All patients, especially elderly and those with history of GI bleeding'
            });
        }

        // Metformin + Alcohol interaction
        if (normalizedMeds.includes('metformin') && normalizedMeds.includes('alcohol')) {
            interactions.push({
                drug1: 'Metformin',
                drug2: 'Alcohol',
                severity: 'moderate',
                description: 'Alcohol consumption may increase the risk of lactic acidosis with metformin.',
                mechanism: 'Both affect lactate metabolism in the liver',
                recommendation: 'Limit alcohol consumption. Avoid binge drinking.',
                evidence: 'FDA drug labeling and clinical guidelines',
                population: 'Higher risk in patients with liver or kidney problems'
            });
        }

        // If no interactions found between specific drugs
        if (interactions.length === 0 && medications.length >= 2) {
            return {
                status: 'safe',
                overallRisk: 'low',
                message: 'No significant interactions found between the entered medications.',
                interactions: [],
                recommendations: ['Continue medications as prescribed', 'Report any unusual symptoms to your healthcare provider'],
                disclaimer: 'This check does not replace professional medical advice. Always consult your pharmacist or doctor.'
            };
        }

        const overallRisk = interactions.some(i => i.severity === 'high') ? 'high' :
            interactions.some(i => i.severity === 'moderate') ? 'moderate' : 'low';

        return {
            status: interactions.length > 0 ? 'interactions_found' : 'safe',
            overallRisk,
            message: interactions.length > 0
                ? `Found ${interactions.length} potential interaction(s) requiring attention.`
                : 'No significant interactions detected.',
            interactions,
            recommendations: [
                'Discuss these findings with your healthcare provider',
                'Do not stop or change medications without medical advice',
                'Report any unusual symptoms immediately'
            ],
            disclaimer: 'This information is for educational purposes. Always consult healthcare professionals.'
        };
    }
};

// ============================================
// SYMPTOM CHECKER DATA
// ============================================
export const mockSymptomChecker = {
    commonSymptoms: [
        'Headache', 'Fever', 'Cough', 'Fatigue', 'Nausea',
        'Dizziness', 'Chest Pain', 'Shortness of Breath', 'Abdominal Pain',
        'Back Pain', 'Joint Pain', 'Sore Throat', 'Runny Nose'
    ],

    emergencySymptoms: [
        'chest pain', 'difficulty breathing', 'severe bleeding',
        'sudden numbness', 'severe allergic reaction', 'loss of consciousness',
        'stroke symptoms', 'heart attack', 'unable to breathe'
    ],

    assessSymptoms: (symptomData) => {
        const { primarySymptom, duration, severity, associatedSymptoms, age, pregnant } = symptomData;

        // Check for emergency
        const isEmergency = mockSymptomChecker.emergencySymptoms.some(
            e => primarySymptom.toLowerCase().includes(e)
        );

        if (isEmergency) {
            return {
                urgency: 'emergency',
                urgencyLevel: 4,
                message: '⚠️ This may be a medical emergency',
                recommendation: 'Please seek immediate medical attention. Call emergency services (911) or go to the nearest emergency room.',
                possibleCauses: [],
                warningsSigns: ['Symptoms described require immediate professional evaluation'],
                nextSteps: ['Call emergency services immediately', 'Do not wait to see if symptoms improve'],
                selfCare: [],
                disclaimer: 'This is not a diagnosis. Seek professional medical care immediately.'
            };
        }

        // Determine urgency based on severity
        let urgency, urgencyLevel, recommendation;

        if (severity >= 8 || (pregnant && severity >= 6)) {
            urgency = 'same-day';
            urgencyLevel = 3;
            recommendation = 'Contact your healthcare provider today for evaluation.';
        } else if (severity >= 5 || duration === 'more than a week') {
            urgency = 'routine';
            urgencyLevel = 2;
            recommendation = 'Schedule an appointment with your healthcare provider soon.';
        } else {
            urgency = 'self-care';
            urgencyLevel = 1;
            recommendation = 'Monitor symptoms and try home care measures. Seek care if symptoms worsen.';
        }

        // Generate response based on symptom
        const symptomLower = primarySymptom.toLowerCase();
        let possibleCauses = [];
        let selfCare = [];

        if (symptomLower.includes('headache')) {
            possibleCauses = ['Tension headache', 'Dehydration', 'Eye strain', 'Migraine', 'Stress'];
            selfCare = ['Rest in a quiet, dark room', 'Stay hydrated', 'Apply cold or warm compress', 'Over-the-counter pain relievers'];
        } else if (symptomLower.includes('fever')) {
            possibleCauses = ['Viral infection', 'Bacterial infection', 'Inflammatory conditions'];
            selfCare = ['Rest', 'Stay hydrated', 'Take fever reducers as directed', 'Monitor temperature'];
        } else if (symptomLower.includes('cough')) {
            possibleCauses = ['Common cold', 'Allergies', 'Bronchitis', 'Postnasal drip'];
            selfCare = ['Stay hydrated', 'Use honey for soothing', 'Humidifier may help', 'Avoid irritants'];
        } else {
            possibleCauses = ['Multiple conditions may cause this symptom', 'Further evaluation recommended'];
            selfCare = ['Rest', 'Monitor symptoms', 'Stay hydrated'];
        }

        return {
            urgency,
            urgencyLevel,
            message: `Based on your symptoms, this appears to be a ${urgency} situation.`,
            recommendation,
            possibleCauses,
            warningsSigns: [
                'Symptoms worsening rapidly',
                'New severe symptoms appearing',
                'Difficulty breathing',
                'High fever (above 103°F/39.4°C)',
                'Signs of dehydration'
            ],
            nextSteps: urgency === 'self-care'
                ? ['Try home care measures', 'Monitor for changes', 'Rest and hydrate']
                : ['Contact healthcare provider', 'Prepare symptom history', 'List current medications'],
            selfCare,
            ageConsiderations: age > 65 ? 'As a senior, symptoms may require earlier medical evaluation.' : null,
            pregnancyNote: pregnant ? 'During pregnancy, consult your healthcare provider about any concerning symptoms.' : null,
            disclaimer: 'This is for educational purposes only and does not constitute a medical diagnosis.'
        };
    }
};

// ============================================
// LAB TEST DATA
// ============================================
export const mockLabTests = {
    commonTests: {
        'glucose': {
            name: 'Blood Glucose (Fasting)',
            purpose: 'Measures blood sugar levels to screen for diabetes and monitor glucose control',
            normalRange: '70-100 mg/dL',
            highMeaning: 'May indicate diabetes, prediabetes, or stress response',
            lowMeaning: 'May indicate hypoglycemia, medication effects, or hormonal issues',
            factors: ['Fasting status', 'Time of day', 'Medications', 'Recent meals']
        },
        'hemoglobin': {
            name: 'Hemoglobin',
            purpose: 'Measures oxygen-carrying protein in red blood cells',
            normalRange: 'Men: 13.5-17.5 g/dL, Women: 12.0-16.0 g/dL',
            highMeaning: 'May indicate dehydration, lung disease, or polycythemia',
            lowMeaning: 'May indicate anemia, blood loss, or nutritional deficiencies',
            factors: ['Altitude', 'Hydration', 'Gender', 'Age']
        },
        'cholesterol': {
            name: 'Total Cholesterol',
            purpose: 'Measures total blood cholesterol to assess cardiovascular risk',
            normalRange: 'Less than 200 mg/dL',
            highMeaning: 'Increased cardiovascular disease risk',
            lowMeaning: 'Usually not a concern unless very low',
            factors: ['Diet', 'Exercise', 'Genetics', 'Medications']
        },
        'creatinine': {
            name: 'Creatinine',
            purpose: 'Measures kidney function by assessing waste product levels',
            normalRange: 'Men: 0.7-1.3 mg/dL, Women: 0.6-1.1 mg/dL',
            highMeaning: 'May indicate reduced kidney function',
            lowMeaning: 'May indicate low muscle mass',
            factors: ['Muscle mass', 'Diet', 'Hydration', 'Medications']
        }
    },

    interpretResult: (testName, value, unit) => {
        const test = mockLabTests.commonTests[testName.toLowerCase()] || {
            name: testName,
            purpose: 'Measures specific health parameters',
            normalRange: 'Varies - consult reference range on report',
            factors: ['Individual variation', 'Laboratory methods']
        };

        return {
            testName: test.name,
            userValue: `${value} ${unit}`,
            normalRange: test.normalRange,
            purpose: test.purpose,
            interpretation: 'Please compare your value with the reference range on your lab report.',
            factors: test.factors,
            recommendation: 'Discuss these results with your healthcare provider for personalized interpretation.',
            urgency: 'routine',
            disclaimer: 'Lab interpretations require professional medical context. Consult your doctor.'
        };
    }
};

// ============================================
// RESEARCH ASSISTANT DATA
// ============================================
export const mockResearchData = {
    samplePapers: [
        {
            id: 'paper_001',
            title: 'Efficacy and Safety of mRNA COVID-19 Vaccines: A Systematic Review',
            authors: ['Johnson A', 'Smith B', 'Williams C'],
            journal: 'Journal of Clinical Medicine',
            year: 2024,
            abstract: 'Background: mRNA vaccines represent a breakthrough in immunization technology...',
            keywords: ['COVID-19', 'mRNA vaccines', 'efficacy', 'safety']
        },
        {
            id: 'paper_002',
            title: 'Machine Learning Applications in Medical Diagnosis',
            authors: ['Chen X', 'Kumar R'],
            journal: 'Digital Health Journal',
            year: 2023,
            abstract: 'This review examines the current state of machine learning in healthcare...',
            keywords: ['machine learning', 'AI', 'diagnosis', 'healthcare']
        }
    ],

    generateSummary: (paperContent) => ({
        objectives: 'To evaluate the long-term efficacy and safety profile of the intervention.',
        methodology: 'Systematic review and meta-analysis of randomized controlled trials.',
        keyFindings: [
            'Primary endpoint achieved statistical significance (p < 0.05)',
            'Safety profile consistent with previous studies',
            'Subgroup analysis showed benefit across demographics'
        ],
        conclusions: 'The intervention demonstrates promising results for the target population.',
        limitations: ['Limited long-term follow-up data', 'Potential selection bias'],
        clinicalRelevance: 'Findings support consideration of this approach in clinical practice.'
    }),

    generateQuestions: (paperContent) => [
        {
            question: 'What was the primary objective of this study?',
            answer: 'To evaluate the efficacy and safety of the intervention in the target population.'
        },
        {
            question: 'What methodology was used in this research?',
            answer: 'The study employed a systematic review and meta-analysis approach.'
        },
        {
            question: 'What were the main findings?',
            answer: 'The study found statistically significant results supporting the primary hypothesis.'
        },
        {
            question: 'What are the clinical implications?',
            answer: 'The findings support consideration of this approach in clinical practice guidelines.'
        },
        {
            question: 'What limitations were identified?',
            answer: 'Limited long-term data and potential selection bias were noted as key limitations.'
        }
    ],

    translateText: (text, targetLang) => {
        // Simulated translation
        if (targetLang === 'ar') {
            return 'هذا نص مترجم تجريبي للبحث الطبي. في التطبيق الفعلي، سيتم توفير ترجمة دقيقة.';
        }
        return 'This is sample translated text. In the actual implementation, accurate translation will be provided.';
    }
};

// ============================================
// DASHBOARD STATS
// ============================================
export const mockDashboardStats = {
    totalChats: 24,
    todayMessages: 12,
    researchPapers: 8,
    drugChecks: 5,
    recentActivity: [
        { type: 'chat', title: 'Hypertension Management', time: '2 hours ago' },
        { type: 'drug', title: 'Drug Interaction Check', time: '5 hours ago' },
        { type: 'research', title: 'Paper Analysis', time: 'Yesterday' }
    ]
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const generateId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const formatTimestamp = (date = new Date()) => date.toISOString();
