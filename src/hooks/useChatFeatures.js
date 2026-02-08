import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

// Hook for voice recording using Web Speech API
export const useVoiceRecorder = () => {
    const { i18n } = useTranslation();
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef(null);

    // Function to initialize or update recognition language
    const initRecognition = () => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();

            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;

            // Set language based on active language: support both ar-SA and en-US
            // Improved language detection
            const currentLang = i18n.language || 'en';
            recognitionRef.current.lang = currentLang.startsWith('ar') ? 'ar-EG' : 'en-US';
            console.log("Voice Recorder Language set to:", recognitionRef.current.lang);

            recognitionRef.current.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript + ' ';
                    } else {
                        interimTranscript += transcript;
                    }
                }

                setTranscript(finalTranscript || interimTranscript);
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                setIsRecording(false);
            };

            recognitionRef.current.onend = () => {
                setIsRecording(false);
            };
        }
    };

    useEffect(() => {
        initRecognition();

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [i18n.language]); // Re-initialize if language changes

    const startRecording = () => {
        if (recognitionRef.current) {
            setTranscript('');
            setIsRecording(true);
            recognitionRef.current.start();
        } else {
            alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
        }
    };

    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsRecording(false);
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    return {
        isRecording,
        transcript,
        startRecording,
        stopRecording,
        toggleRecording,
    };
};

// Hook for file upload with preview
export const useFileUpload = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);

    const handleFileSelect = (file) => {
        if (!file) return;

        setSelectedFile(file);

        // Create preview for images
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFilePreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setFilePreview(null);
        }
    };

    const clearFile = () => {
        setSelectedFile(null);
        setFilePreview(null);
    };

    return {
        selectedFile,
        filePreview,
        handleFileSelect,
        clearFile,
    };
};
