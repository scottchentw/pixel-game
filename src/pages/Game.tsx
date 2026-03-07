import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getAvatarUrl } from '../utils/dicebear';

interface Question {
    id: string;
    question: string;
    options: {
        A: string;
        B: string;
        C: string;
        D: string;
    };
}

interface AnswerRecord {
    id: string;
    answer: string;
}

const GAS_URL = import.meta.env.VITE_GOOGLE_APP_SCRIPT_URL;
const COUNT = import.meta.env.VITE_QUESTION_COUNT || '5';
const THRESHOLD = import.meta.env.VITE_PASS_THRESHOLD || '3';

const Game: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const userId = location.state?.id;

    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<AnswerRecord[]>([]);
    const [loadingMsg, setLoadingMsg] = useState('FETCHING DATA...');
    const fetchedRef = useRef(false);

    useEffect(() => {
        if (!userId) {
            navigate('/');
            return;
        }

        if (fetchedRef.current) return;
        fetchedRef.current = true;

        const fetchQuestions = async () => {
            if (!GAS_URL) {
                setLoadingMsg('ERROR: VITE_GOOGLE_APP_SCRIPT_URL is missing in .env');
                return;
            }

            try {
                const res = await fetch(`${GAS_URL}?count=${COUNT}`);
                if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
                const data = await res.json();

                if (data.success && data.data) {
                    setQuestions(data.data);
                    setLoadingMsg('');
                } else {
                    setLoadingMsg('ERROR: ' + (data.error || 'Failed to fetch'));
                }
            } catch (err: any) {
                console.error('GAS Fetch Error:', err);
                setLoadingMsg('NETWORK ERROR: Please Check GAS URL (Check Console)');
            }
        };

        fetchQuestions();
    }, [userId, navigate]);

    const handleAnswer = async (optionKey: string) => {
        const q = questions[currentIndex];
        const newAnswers = [...answers, { id: q.id, answer: optionKey }];

        if (currentIndex + 1 < questions.length) {
            setAnswers(newAnswers);
            setCurrentIndex(currentIndex + 1);
        } else {
            setLoadingMsg('CALCULATING SCORE...');
            try {
                const payload = {
                    id: userId,
                    answers: newAnswers,
                    passThreshold: parseInt(THRESHOLD, 10)
                };

                const res = await fetch(GAS_URL, {
                    method: 'POST',
                    // Use text/plain to avoid CORS preflight, it avoids Google sending 405 Method Not Allowed
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify(payload)
                });

                const data = await res.json();

                if (data.success) {
                    navigate('/result', {
                        state: {
                            score: data.score,
                            passed: data.passed,
                            total: questions.length
                        }
                    });
                } else {
                    setLoadingMsg('ERROR: ' + data.error);
                }
            } catch (err: any) {
                setLoadingMsg('SUBMIT FAILED');
            }
        }
    };

    if (loadingMsg) {
        return (
            <div className="pixel-box">
                <h2 className="loading-text" style={{ color: 'var(--primary-color)' }}>{loadingMsg}</h2>
            </div>
        );
    }

    if (questions.length === 0) return null;

    const q = questions[currentIndex];

    return (
        <div className="pixel-box" style={{ maxWidth: '600px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '12px' }}>
                <span style={{ color: 'var(--secondary-color)' }}>STAGE {currentIndex + 1}/{questions.length}</span>
                <span>PLAYER: {userId}</span>
            </div>

            <img
                src={getAvatarUrl(`boss_${currentIndex}`)}
                alt="Boss Avatar"
                className="pixel-img"
            />

            <div style={{ minHeight: '80px', marginBottom: '20px', fontSize: '16px', lineHeight: '1.4' }}>
                {q.question}
            </div>

            <div className="options-grid">
                {(Object.entries(q.options) as [string, string][]).map(([key, val]) => {
                    if (!val) return null; // Fallback for empty strings
                    return (
                        <button
                            key={key}
                            className="pixel-btn"
                            style={{ width: '100%', textAlign: 'left', textTransform: 'none', padding: '16px 12px' }}
                            onClick={() => handleAnswer(key)}
                        >
                            <span style={{ color: 'var(--secondary-color)', marginRight: '8px' }}>{key}.</span>
                            <span style={{ fontSize: '12px' }}>{val}</span>
                        </button>
                    )
                })}
            </div>
        </div>
    );
};

export default Game;
