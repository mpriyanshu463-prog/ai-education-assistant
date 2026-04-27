import { useState, useEffect } from 'react';

function Dashboard({ user, onLogout }) {
    const [stats, setStats] = useState(null);
    const [progress, setProgress] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}` };

            const [statsRes, progressRes] = await Promise.all([
                fetch(`${API_BASE}/api/progress/stats/summary`, { headers }),
                fetch(`${API_BASE}/api/progress`, { headers })
            ]);

            if (statsRes.ok) {
                const statsData = await statsRes.json();
                setStats(statsData.stats);
            }

            if (progressRes.ok) {
                const progressData = await progressRes.json();
                setProgress(progressData.progress);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        onLogout();
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="user-info">
                    <h1>Welcome back, {user.profile?.firstName || user.username}!</h1>
                    <p>{user.role === 'admin' ? 'Administrator' : user.role === 'teacher' ? 'Teacher' : 'Student'}</p>
                </div>
                <button onClick={handleLogout} className="logout-button">Logout</button>
            </header>

            <div className="dashboard-tabs">
                <button
                    className={activeTab === 'overview' ? 'active' : ''}
                    onClick={() => setActiveTab('overview')}
                >
                    Overview
                </button>
                <button
                    className={activeTab === 'progress' ? 'active' : ''}
                    onClick={() => setActiveTab('progress')}
                >
                    Progress
                </button>
                <button
                    className={activeTab === 'achievements' ? 'active' : ''}
                    onClick={() => setActiveTab('achievements')}
                >
                    Achievements
                </button>
            </div>

            <div className="dashboard-content">
                {activeTab === 'overview' && stats && (
                    <div className="stats-grid">
                        <div className="stat-card">
                            <h3>Total Chats</h3>
                            <div className="stat-value">{stats.totalChats || 0}</div>
                        </div>
                        <div className="stat-card">
                            <h3>Total Quizzes</h3>
                            <div className="stat-value">{stats.totalQuizzes || 0}</div>
                        </div>
                        <div className="stat-card">
                            <h3>Study Time</h3>
                            <div className="stat-value">{Math.round((stats.totalStudyTime || 0) / 60)}h</div>
                        </div>
                        <div className="stat-card">
                            <h3>Average Progress</h3>
                            <div className="stat-value">{Math.round(stats.averageProgress || 0)}%</div>
                        </div>
                        <div className="stat-card">
                            <h3>Current Streak</h3>
                            <div className="stat-value">{stats.currentStreak || 0} days</div>
                        </div>
                        <div className="stat-card">
                            <h3>Subjects</h3>
                            <div className="stat-value">{stats.totalSubjects || 0}</div>
                        </div>
                    </div>
                )}

                {activeTab === 'progress' && (
                    <div className="progress-section">
                        <h2>Your Learning Progress</h2>
                        {progress.length === 0 ? (
                            <p className="no-data">No progress data yet. Start learning to see your progress here!</p>
                        ) : (
                            <div className="progress-list">
                                {progress.map((item, index) => (
                                    <div key={index} className="progress-item">
                                        <div className="progress-header">
                                            <h3>{item.subject} - {item.topic}</h3>
                                            <span className="progress-percentage">{Math.round(item.progress)}%</span>
                                        </div>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{ width: `${item.progress}%` }}
                                            ></div>
                                        </div>
                                        <div className="progress-details">
                                            <span>Completed: {item.completedItems.length} items</span>
                                            <span>Study time: {Math.round(item.timeSpent / 60)}h {item.timeSpent % 60}m</span>
                                            <span>Last studied: {new Date(item.lastStudied).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'achievements' && (
                    <div className="achievements-section">
                        <h2>Your Achievements</h2>
                        {stats && stats.achievements && stats.achievements.length > 0 ? (
                            <div className="achievements-grid">
                                {stats.achievements.map((achievement, index) => (
                                    <div key={index} className="achievement-card">
                                        <div className="achievement-icon">{achievement.icon}</div>
                                        <div className="achievement-content">
                                            <h3>{achievement.title}</h3>
                                            <p>{achievement.description}</p>
                                            <small>Earned: {new Date(achievement.earnedAt).toLocaleDateString()}</small>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="no-data">No achievements yet. Keep learning to unlock achievements!</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;