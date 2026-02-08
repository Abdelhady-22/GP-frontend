import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import './SymptomChecker.css';

function SymptomChecker() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [step, setStep] = useState(1);

    // State for answers
    const [primarySymptom, setPrimarySymptom] = useState(null);
    const [duration, setDuration] = useState(null);
    const [severity, setSeverity] = useState(5);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);

    // Step 1 Options
    const symptoms = [
        { id: 'headache', label: t('symptomChecker.step1.options.headache') },
        { id: 'chestPain', label: t('symptomChecker.step1.options.chestPain') },
        { id: 'fever', label: t('symptomChecker.step1.options.fever') },
        { id: 'fatigue', label: t('symptomChecker.step1.options.fatigue') },
        { id: 'cough', label: t('symptomChecker.step1.options.cough') },
        { id: 'other', label: t('symptomChecker.step1.options.other') }
    ];

    // Step 2 Options
    const durations = [
        { id: 'less24h', label: t('symptomChecker.step2.options.less24h') },
        { id: '1to3d', label: t('symptomChecker.step2.options.1to3d') },
        { id: '4to7d', label: t('symptomChecker.step2.options.4to7d') },
        { id: 'moreWeek', label: t('symptomChecker.step2.options.moreWeek') }
    ];

    // Handlers
    const handleNext = () => setStep(prev => prev + 1);
    const handleBack = () => setStep(prev => prev - 1);

    const handleAnalysis = async () => {
        setAnalyzing(true);
        try {
            // Simulate AI delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Mock Result based on inputs
            const mockResult = {
                causes: [
                    { name: t('symptomChecker.step1.options.' + primarySymptom) + ' (Analysis)', type: 'common', description: 'AI analysis suggests common factors.' },
                    { name: 'General Fatigue', type: 'possible', description: 'Often associated with various conditions.' }
                ],
                warnings: [
                    'Sudden or severe changes',
                    'Dizziness or fainting',
                    'High fever'
                ],
                nextSteps: [
                    'Rest and monitor',
                    'Stay hydrated',
                    'Consult a professional if symptoms persist'
                ]
            };
            setResult(mockResult);
            setAnalyzing(false);
            setStep(4);
        } catch (error) {
            console.error(error);
            setAnalyzing(false);
        }
    };

    // Render Steps
    const renderStep1 = () => (
        <div className="sc-step-card fade-in">
            <div className="sc-progress-bar">
                <div className="sc-progress-fill" style={{ width: '25%' }}></div>
            </div>
            <p className="sc-step-label">{t('symptomChecker.questionLabel', { current: 1, total: 3 })}</p>
            <h2>{t('symptomChecker.step1.question')}</h2>

            <div className="sc-options-grid">
                {symptoms.map(sym => (
                    <button
                        key={sym.id}
                        className={`sc-option-btn ${primarySymptom === sym.id ? 'selected' : ''}`}
                        onClick={() => setPrimarySymptom(sym.id)}
                    >
                        {sym.label}
                    </button>
                ))}
            </div>

            <button
                className="sc-btn-next"
                disabled={!primarySymptom}
                onClick={handleNext}
            >
                {t('symptomChecker.next')}
            </button>
        </div>
    );

    const renderStep2 = () => (
        <div className="sc-step-card fade-in">
            <div className="sc-progress-bar">
                <div className="sc-progress-fill" style={{ width: '50%' }}></div>
            </div>
            <p className="sc-step-label">{t('symptomChecker.questionLabel', { current: 2, total: 3 })}</p>
            <h2>{t('symptomChecker.step2.question')}</h2>

            <div className="sc-options-grid-wide">
                {durations.map(dur => (
                    <button
                        key={dur.id}
                        className={`sc-option-btn wide ${duration === dur.id ? 'selected' : ''}`}
                        onClick={() => setDuration(dur.id)}
                    >
                        {dur.label}
                    </button>
                ))}
            </div>

            <div className="sc-actions">
                <button className="sc-btn-back" onClick={handleBack}>{t('symptomChecker.back')}</button>
                <button
                    className="sc-btn-next"
                    disabled={!duration}
                    onClick={handleNext}
                >
                    {t('symptomChecker.next')}
                </button>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="sc-step-card fade-in">
            <div className="sc-progress-bar">
                <div className="sc-progress-fill" style={{ width: '75%' }}></div>
            </div>
            <p className="sc-step-label">{t('symptomChecker.questionLabel', { current: 3, total: 3 })}</p>
            <h2>{t('symptomChecker.step3.question')}</h2>

            <div className="sc-slider-container">
                <div className="sc-slider-labels">
                    <span>{t('symptomChecker.step3.mild')}</span>
                    <span className="sc-slider-val">{severity}</span>
                    <span>{t('symptomChecker.step3.severe')}</span>
                </div>
                <input
                    type="range"
                    min="1" max="10"
                    value={severity}
                    onChange={(e) => setSeverity(parseInt(e.target.value))}
                    className="sc-range-slider"
                />
            </div>

            <div className="sc-actions">
                <button className="sc-btn-back" onClick={handleBack}>{t('symptomChecker.back')}</button>
                <button className="sc-btn-next" onClick={handleAnalysis}>
                    {analyzing ? t('symptomChecker.analyzing') : t('symptomChecker.next')}
                </button>
            </div>
        </div>
    );

    const renderResults = () => (
        <div className="sc-results-container fade-in">
            <div className="sc-results-card">
                <h3>{t('symptomChecker.results.causes')}</h3>
                <div className="sc-causes-list">
                    {result.causes.map((cause, idx) => (
                        <div key={idx} className="sc-cause-item">
                            <div className="sc-cause-header">
                                <h4>{cause.name}</h4>
                                <span className={`sc-tag ${cause.type}`}>{cause.type === 'common' ? t('common.success') : t('common.loading')}</span>
                            </div>
                            <p>{cause.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="sc-results-card warning-card">
                <h3>{t('symptomChecker.results.warnings')}</h3>
                <ul>
                    {result.warnings.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
            </div>

            <div className="sc-results-card next-steps-card">
                <h3>{t('symptomChecker.results.nextSteps')}</h3>
                <ul>
                    {result.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
            </div>

            <button className="sc-btn-restart" onClick={() => {
                setStep(1);
                setPrimarySymptom(null);
                setDuration(null);
                setResult(null);
            }}>
                {t('symptomChecker.results.restart')}
            </button>
        </div>
    );

    return (
        <>
            <ToolOverlay toolId="symptomChecker" characterId={1} />
            <Navbar />

            <div className="sc-page-container fade-in">
                <div className="tool-header">
                    <button className="back-btn" onClick={() => navigate('/dashboard', { state: { activeTab: 'tools' } })}>← {t('common.back')}</button>
                    <div>
                        <h1>{t('symptomChecker.title')}</h1>
                        <p className="header-subtitle">{t('dashboard.tools.symptomChecker.desc')}</p>
                    </div>
                </div>

                <div className="sc-content-wrapper">
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                    {step === 4 && analyzing && (
                        <div className="sc-loading">
                            <div className="sc-spinner"></div>
                            <p>{t('symptomChecker.analyzing')}</p>
                        </div>
                    )}
                    {step === 4 && result && !analyzing && renderResults()}
                </div>
            </div>
        </>
    );
}

export default SymptomChecker;
