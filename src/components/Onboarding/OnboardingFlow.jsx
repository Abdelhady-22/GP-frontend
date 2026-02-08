import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
    Hand, MessageCircle, Pill, FlaskConical, FileText,
    Hospital, BookOpen, HeartPulse, Stethoscope, Syringe, Info, Check
} from 'lucide-react';

function OnboardingFlow() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [agreedToTerms, setAgreedToTerms] = useState(false);

    const slides = [
        {
            title: 'Welcome to MAISYS',
            icon: <Hand size={40} />,
            description: 'MAISYS is an AI-powered medical assistant designed to help users understand health information safely and clearly using trusted medical sources.',
        },
        {
            title: 'Core Capabilities',
            features: [
                { icon: <MessageCircle size={24} />, title: 'Medical AI chatbot with cited sources', description: 'Get answers backed by verified medical literature' },
                { icon: <Pill size={24} />, title: 'Drug interaction checking', description: 'Check safety of medication combinations' },
                { icon: <FlaskConical size={24} />, title: 'Lab test explanation', description: 'Understand your lab results clearly' },
                { icon: <FileText size={24} />, title: 'Research paper assistant', description: 'Analyze and discuss medical research' }
            ]
        },
        {
            title: 'Who MAISYS Is For',
            userGroups: [
                { icon: <Hospital size={24} />, title: 'Patients', description: 'Seeking reliable medical information' },
                { icon: <BookOpen size={24} />, title: 'Medical students and researchers', description: 'Quick reference and learning assistance' },
                { icon: <HeartPulse size={24} />, title: 'Healthcare professionals', description: 'Quick reference during consultations' }
            ]
        },
        {
            title: 'Safety & Consent',
            disclaimer: true
        },
        {
            final: true
        }
    ];

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide(currentSlide + 1);
        } else if (currentSlide === slides.length - 1) {
            localStorage.setItem('maisys_onboarding_completed', 'true');
            navigate('/dashboard');
        }
    };

    const handleBack = () => {
        if (currentSlide > 0) {
            setCurrentSlide(currentSlide - 1);
        }
    };

    const slideVariants = {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 }
    };

    return (
        <div className="auth-container">
            {/* Medical Background Decorations - Using CSS instead of emoji */}
            <div className="medical-bg-icon medical-icon-1 float-icon"><Pill size={100} /></div>
            <div className="medical-bg-icon medical-icon-2 float-icon" style={{ animationDelay: '1s' }}><Stethoscope size={100} /></div>
            <div className="medical-bg-icon medical-icon-3 float-icon" style={{ animationDelay: '2s' }}><FlaskConical size={100} /></div>
            <div className="medical-bg-icon medical-icon-4 float-icon" style={{ animationDelay: '3s' }}><Syringe size={100} /></div>

            <AnimatePresence mode="wait">
                {currentSlide < 4 ? (
                    <motion.div
                        key="standard-card"
                        className="auth-card"
                        style={{ maxWidth: '500px', width: '90%' }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.6 }}
                    >
                        {/* MAISYS Logo */}
                        <div className="auth-logo-text" style={{ textAlign: 'center', marginBottom: '32px' }}>
                            <img
                                src="/assets/images/uploaded_image_1_1768681292232.png"
                                alt="MAISYS Logo"
                                style={{ height: '48px', width: 'auto' }}
                            />
                        </div>

                        {/* Progress Dots */}
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '32px' }}>
                            {slides.slice(0, 4).map((_, index) => (
                                <motion.div
                                    key={index}
                                    animate={{
                                        width: index === currentSlide ? '32px' : '10px',
                                        background: index === currentSlide ? 'var(--color-primary-cyan)' : 'rgba(255, 255, 255, 0.2)'
                                    }}
                                    style={{
                                        height: '6px',
                                        borderRadius: 'var(--radius-full)',
                                        transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                                    }}
                                />
                            ))}
                        </div>

                        {/* Slide Content */}
                        <div className="auth-body" style={{ minHeight: '300px', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentSlide}
                                    variants={slideVariants}
                                    initial="initial"
                                    animate="animate"
                                    exit="exit"
                                    transition={{ duration: 0.4, ease: "easeInOut" }}
                                    style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    {currentSlide === 0 && (
                                        <div style={{ textAlign: 'center', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', boxSizing: 'border-box' }}>
                                            <div style={{ fontSize: '40px', marginBottom: '16px' }}>
                                                {slides[0].icon}
                                            </div>
                                            <h1 className="auth-title glow-title" style={{ marginBottom: '16px', color: '#ffffff', fontSize: '24px', textAlign: 'center', width: '100%', margin: '0 auto 16px auto', display: 'block' }}>
                                                {slides[0].title}
                                            </h1>
                                            <p style={{ color: '#e2e8f0', fontSize: '16px', lineHeight: '1.6', textAlign: 'center', maxWidth: '380px', margin: '0 auto' }}>
                                                {slides[0].description}
                                            </p>
                                        </div>
                                    )}

                                    {currentSlide === 1 && (
                                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <h1 className="auth-title glow-title" style={{ marginBottom: '32px', color: '#00D4FF', fontSize: '24px', fontWeight: '700' }}>
                                                {slides[1].title}
                                            </h1>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%' }}>
                                                {slides[1].features.map((feature, index) => (
                                                    <motion.div
                                                        key={index}
                                                        whileHover={{ scale: 1.02, background: 'rgba(255, 255, 255, 0.1)' }}
                                                        style={{
                                                            background: 'rgba(255, 255, 255, 0.05)',
                                                            padding: '24px 16px',
                                                            borderRadius: '16px',
                                                            border: '1px solid rgba(255, 255, 255, 0.05)',
                                                            textAlign: 'left',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            gap: '12px'
                                                        }}
                                                    >
                                                        <div style={{ fontSize: '24px' }}>{feature.icon}</div>
                                                        <div>
                                                            <div style={{ fontWeight: '700', marginBottom: '4px', color: '#ffffff', fontSize: '14px', lineHeight: '1.4' }}>
                                                                {feature.title}
                                                            </div>
                                                            <div style={{ fontSize: '12px', color: '#A0AEC0', lineHeight: '1.5' }}>
                                                                {feature.description}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {currentSlide === 2 && (
                                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <h1 className="auth-title glow-title" style={{ marginBottom: '32px', color: '#00D4FF', fontSize: '24px', fontWeight: '700' }}>
                                                {slides[2].title}
                                            </h1>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                                                {slides[2].userGroups.map((group, index) => (
                                                    <motion.div
                                                        key={index}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: index * 0.1 }}
                                                        style={{
                                                            background: 'rgba(255, 255, 255, 0.05)',
                                                            padding: '16px 20px',
                                                            borderRadius: '12px',
                                                            border: '1px solid rgba(255, 255, 255, 0.05)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '16px'
                                                        }}
                                                    >
                                                        <div style={{ fontSize: '24px', background: 'rgba(255, 255, 255, 0.08)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                            {group.icon}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: '700', color: '#ffffff', fontSize: '15px', marginBottom: '2px' }}>{group.title}</div>
                                                            <div style={{ fontSize: '13px', color: '#A0AEC0' }}>{group.description}</div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {currentSlide === 3 && (
                                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <h1 className="auth-title glow-title" style={{ marginBottom: '32px', color: '#00D4FF', fontSize: '24px', fontWeight: '700' }}>
                                                {slides[3].title}
                                            </h1>

                                            <motion.div
                                                initial={{ scale: 0.95, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                style={{
                                                    background: 'rgba(0, 212, 255, 0.08)',
                                                    border: '1px solid rgba(0, 212, 255, 0.2)',
                                                    borderRadius: '16px',
                                                    padding: '24px',
                                                    marginBottom: '24px',
                                                    width: '100%'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                                                    <div style={{ color: 'var(--color-primary-cyan)', marginTop: '2px' }}><Info size={24} /></div>
                                                    <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#E2E8F0', fontWeight: '500' }}>
                                                        MAISYS does not diagnose diseases, prescribe treatments, or replace healthcare professionals or emergency services.
                                                    </div>
                                                </div>
                                            </motion.div>

                                            <div style={{
                                                width: '100%',
                                                background: 'rgba(255, 255, 255, 0.03)',
                                                borderRadius: '12px',
                                                padding: '20px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                border: '1px solid rgba(255, 255, 255, 0.05)'
                                            }}>
                                                <div
                                                    onClick={() => setAgreedToTerms(!agreedToTerms)}
                                                    style={{
                                                        width: '24px',
                                                        height: '24px',
                                                        borderRadius: '6px',
                                                        background: agreedToTerms ? 'var(--color-primary-cyan)' : 'rgba(255, 255, 255, 0.1)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                >
                                                    {agreedToTerms && <Check size={14} style={{ color: '#0A1628' }} />}
                                                </div>
                                                <label
                                                    htmlFor="agreeToTerms"
                                                    onClick={() => setAgreedToTerms(!agreedToTerms)}
                                                    style={{ fontSize: '14px', color: '#ffffff', cursor: 'pointer', userSelect: 'none', fontWeight: '500' }}
                                                >
                                                    I understand and agree to the medical disclaimer and terms
                                                </label>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>

                            {/* Navigation Buttons */}
                            <div style={{ display: 'flex', gap: '12px', marginTop: '40px', width: '100%' }}>
                                {currentSlide > 0 && (
                                    <button
                                        type="button"
                                        className="btn-auth btn-secondary"
                                        onClick={handleBack}
                                        style={{ flex: 1, padding: '14px', fontSize: '15px', fontWeight: '600', marginTop: 0 }}
                                    >
                                        Back
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="btn-auth"
                                    onClick={handleNext}
                                    disabled={currentSlide === 3 && !agreedToTerms}
                                    style={{ flex: 2, padding: '14px', fontSize: '15px', fontWeight: '700', marginTop: 0 }}
                                >
                                    {currentSlide === 3 ? 'Get Started' : 'Next'}
                                </button>
                            </div>
                        </div>

                        <div style={{
                            textAlign: 'center',
                            marginTop: '24px',
                            fontSize: '13px',
                            color: 'var(--color-text-secondary-dark)',
                            fontStyle: 'italic'
                        }}>
                            Educational medical assistance – not a doctor
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="final-overlay"
                        className="onboarding-final-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="onboarding-final-content">
                            <div className="onboarding-final-layout">
                                <motion.div
                                    className="onboarding-final-text"
                                    initial={{ opacity: 0, x: -50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.5, duration: 0.8 }}
                                >
                                    <span className="welcome-tag">{t('onboarding.final.subtitle')}</span>
                                    <h1>{t('onboarding.final.title')}</h1>
                                    <p>{t('onboarding.final.description')}</p>

                                    <motion.button
                                        className="btn-auth btn-welcome-final"
                                        whileHover={{ scale: 1.05, boxShadow: '0 0 25px var(--color-primary-cyan)' }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleNext}
                                    >
                                        <span>{t('onboarding.final.enterBtn')}</span>
                                        <i className="fas fa-arrow-right"></i>
                                    </motion.button>
                                </motion.div>

                                <motion.div
                                    className="onboarding-final-visual"
                                    initial={{ opacity: 0, scale: 0.8, x: 50 }}
                                    animate={{ opacity: 1, scale: 1, x: 0 }}
                                    transition={{ delay: 0.8, duration: 1 }}
                                >
                                    <img
                                        src="/assets/images/welcome_doctor.png"
                                        alt="Welcome Doctor"
                                        className="welcome-doctor-img"
                                    />
                                    <div className="welcome-doctor-glow"></div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default OnboardingFlow;
