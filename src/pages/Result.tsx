import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Result: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const state = location.state as {
        score: number;
        passed: boolean;
        total: number;
    } | null;

    if (!state) {
        return (
            <div className="pixel-box">
                <button className="pixel-btn" onClick={() => navigate('/')}>RETURN</button>
            </div>
        );
    }

    const { score, passed, total } = state;

    return (
        <div className="pixel-box">
            <h1 className="title" style={{ color: passed ? 'var(--secondary-color)' : 'var(--primary-color)', marginBottom: '20px' }}>
                {passed ? 'STAGE CLEAR!' : 'GAME OVER'}
            </h1>

            <div style={{ fontSize: '24px', margin: '30px 0' }}>
                SCORE: <span style={{ color: passed ? 'var(--secondary-color)' : 'var(--primary-color)' }}>{score}</span> / {total}
            </div>

            <div style={{ marginBottom: '40px', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                {passed
                    ? 'EXCELLENT WORK!\nYOU DEFEATED ALL BOSSES!'
                    : 'NOT ENOUGH POINTS.\nTRY AGAIN!'}
            </div>

            <button className="pixel-btn" onClick={() => navigate('/')}>
                RETRY? (INSERT COIN)
            </button>
        </div>
    );
};

export default Result;
