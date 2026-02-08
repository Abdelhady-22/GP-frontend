import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { staggerContainer, fadeInUp } from '../../utils/medical-motion';
import { toolsAPI } from '../../services/api';
import Navbar from '../Layout/Navbar';
import ToolOverlay from '../Utility/ToolOverlay';
import './DrugInteractionChecker.css';
import { AlertTriangle } from 'lucide-react';

function DrugInteractionChecker() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [selectedDrugs, setSelectedDrugs] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [analyzing, setAnalyzing] = useState(false);
    const [results, setResults] = useState(null);

    const commonDrugs = [
        'Aspirin', 'Ibuprofen', 'Paracetamol', 'Lisinopril', 'Metformin',
        'Atorvastatin', 'Amoxicillin', 'Omeprazole', 'Warfarin', 'Albuterol',
        'Levothyroxine', 'Amlodipine', 'Simvastatin', 'Losartan', 'Gabapentin'
    ];

    const handleAddDrug = (drugName) => {
        if (!selectedDrugs.includes(drugName) && selectedDrugs.length < 5) {
            setSelectedDrugs([...selectedDrugs, drugName]);
            setSearchTerm('');
        }
    };

    const handleRemoveDrug = (drugName) => {
        setSelectedDrugs(selectedDrugs.filter(d => d !== drugName));
        setResults(null);
    };

    const handleAnalyze = async () => {
        if (selectedDrugs.length < 2) return;

        setAnalyzing(true);
        setResults(null);

        try {
            const response = await toolsAPI.checkDrugInteractions(selectedDrugs);
            if (response.success) {
                setResults(response);
            } else {
                console.error("API Error:", response.message);
                alert("Failed to analyze interactions. Please try again.");
            }
        } catch (error) {
            console.error("Interaction check failed", error);
            alert("An error occurred while analyzing interactions.");
        } finally {
            setAnalyzing(false);
        }
    };

    const filteredDrugs = commonDrugs.filter(drug =>
        drug.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !selectedDrugs.includes(drug)
    );

    return (
        <>
            <ToolOverlay toolId="drugChecker" characterId={2} />
            <Navbar />

            <div className="drug-checker-container fade-in">
                {/* Header */}
                <div className="tool-header">
                    <button className="back-btn" onClick={() => navigate('/dashboard', { state: { activeTab: 'tools' } })}>← {t('common.back')}</button>
                    <div>
                        <h1>{t('drugChecker.title')}</h1>
                        <p className="header-subtitle">{t('dashboard.tools.drugChecker.desc')}</p>
                    </div>
                </div>

                <motion.div
                    className="drug-checker-content"
                    initial="hidden"
                    animate="show"
                    variants={staggerContainer}
                >
                    {/* Drug Selection Card */}
                    <motion.div variants={fadeInUp} className="drug-selection-card">
                        <div className="search-section">
                            <input
                                type="text"
                                placeholder={t('drugChecker.placeholder')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="drug-search-input"
                            />
                            {searchTerm && filteredDrugs.length > 0 && (
                                <div className="autocomplete-dropdown">
                                    {filteredDrugs.slice(0, 5).map((drug, index) => (
                                        <div
                                            key={index}
                                            className="autocomplete-item"
                                            onClick={() => handleAddDrug(drug)}
                                        >
                                            {drug}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Selected Drugs Tags */}
                        <div className="selected-drugs-section">
                            <div className="drugs-list">
                                {selectedDrugs.map((drug, index) => (
                                    <div key={index} className="drug-tag">
                                        {drug}
                                        <button onClick={() => handleRemoveDrug(drug)}>×</button>
                                    </div>
                                ))}
                                {selectedDrugs.length === 0 && (
                                    <p className="empty-message">{t('drugChecker.placeholder')}</p>
                                )}
                            </div>
                            <div className="drug-counter">{selectedDrugs.length}/5 {t('drugChecker.added')}</div>
                        </div>

                        <button
                            className="analyze-btn"
                            onClick={handleAnalyze}
                            disabled={selectedDrugs.length < 2 || analyzing}
                        >
                            {analyzing ? t('common.loading') : t('drugChecker.checkBtn')}
                        </button>
                    </motion.div>

                    {/* Results Section */}
                    {results && results.result && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {/* Overall Risk Summary */}
                            <div className="interaction-summary-card">
                                <div className="summary-header">
                                    <h3>Analysis Results</h3>
                                    <span className={`severity-badge ${results.result.overallRisk}`}>
                                        {results.result.overallRisk?.toUpperCase()} RISK
                                    </span>
                                </div>
                                <p className="summary-text">
                                    {results.result.message}
                                </p>
                            </div>

                            {/* Detailed Interactions */}
                            {results.result.interactions && results.result.interactions.map((interaction, index) => (
                                <div key={index} className="interaction-detail-card">
                                    <div className="interaction-header">
                                        <h4>{interaction.drug1} + {interaction.drug2}</h4>
                                        <span className={`severity-badge-${interaction.severity === 'high' ? 'red' : 'orange'}`}>
                                            {interaction.severity?.toUpperCase()}
                                        </span>
                                    </div>

                                    <div className="interaction-section">
                                        <h5>DESCRIPTION</h5>
                                        <p>{interaction.description}</p>
                                    </div>

                                    <div className="interaction-section">
                                        <h5>MECHANISM</h5>
                                        <p>{interaction.mechanism}</p>
                                    </div>

                                    <div className="interaction-section">
                                        <h5>EVIDENCE</h5>
                                        <p>{interaction.evidence}</p>
                                    </div>

                                    <div className="interaction-section">
                                        <h5>{t('symptomChecker.results.nextSteps')}</h5>
                                        <p>{interaction.recommendation}</p>
                                    </div>
                                </div>
                            ))}

                            {/* Recommendations */}
                            {results.result.recommendations && (
                                <div className="warnings-card">
                                    <h4><AlertTriangle size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />{t('symptomChecker.results.warnings')}</h4>
                                    <ul>
                                        {results.result.recommendations.map((rec, index) => (
                                            <li key={index}>{rec}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="disclaimer-text" style={{ marginTop: '20px', fontSize: '12px', opacity: 0.7 }}>
                                {results.result.disclaimer || t('drugChecker.disclaimer')}
                            </div>
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </>
    );
}

export default DrugInteractionChecker;
