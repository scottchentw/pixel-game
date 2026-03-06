import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { preloadAvatars } from '../utils/dicebear';

const QUESTION_COUNT = parseInt(import.meta.env.VITE_QUESTION_COUNT || '5', 10);

const Home: React.FC = () => {
    const [userId, setUserId] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleStart = async () => {
        if (!userId.trim()) return;

        setLoading(true);
        // Preload avatars before starting the game
        try {
            await preloadAvatars(QUESTION_COUNT);
        } catch (err) {
            console.error('Failed to preload avatars', err);
        }

        navigate('/game', { state: { id: userId.trim() } });
    };

    return (
        <div className="pixel-box">
            <h1 className="title">Pixel Quiz<br />Adventure</h1>
            <form action={handleStart}>
                <div>
                    <input
                        type="text"
                        className="pixel-input"
                        placeholder="輸入您的名字"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <button
                    type="submit"
                    className="pixel-btn"
                    disabled={!userId.trim() || loading}
                >
                    {loading ? <span className="loading-text">載入中...</span> : '開始遊戲'}
                </button>
            </form>
            <div style={{ marginTop: '20px', fontSize: '10px', color: '#999' }}>
                2000s Arcade Edition
            </div>
        </div>
    );
};

export default Home;
