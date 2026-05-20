import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [stats, setStats] = useState({ cardsStudiedToday: 0, lastStudyTime: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch('/api/user-stats');
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();
        setStats(data);
      } catch (err) {
        console.error('Error fetching stats:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const lastStudyDate = stats.lastStudyTime
    ? new Date(stats.lastStudyTime).toLocaleDateString()
    : 'Never';

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Flashcard Study App</h1>
      
      {error && <div style={{ color: 'red', marginBottom: '20px' }}>Error: {error}</div>}

      <div style={{ margin: '20px 0', border: '1px solid #ccc', padding: '20px', backgroundColor: '#f9f9f9' }}>
        {loading ? (
          <p>Loading stats...</p>
        ) : (
          <>
            <p><strong>Cards Studied Today:</strong> {stats.cardsStudiedToday}</p>
            <p><strong>Last Study Session:</strong> {lastStudyDate}</p>
          </>
        )}
      </div>

      <div style={{ margin: '20px 0' }}>
        <Link href="/study">
          <button style={{ 
            padding: '12px 20px', 
            width: '100%', 
            cursor: 'pointer', 
            margin: '10px 0',
            fontSize: '16px',
            border: '1px solid #333',
            backgroundColor: '#fff',
            borderRadius: '4px'
          }}>
            Resume Study Session
          </button>
        </Link>

        <Link href="/new-session">
          <button style={{ 
            padding: '12px 20px', 
            width: '100%', 
            cursor: 'pointer', 
            margin: '10px 0',
            fontSize: '16px',
            border: '1px solid #333',
            backgroundColor: '#fff',
            borderRadius: '4px'
          }}>
            Start New Session
          </button>
        </Link>

        <Link href="/edit-cards">
          <button style={{ 
            padding: '12px 20px', 
            width: '100%', 
            cursor: 'pointer', 
            margin: '10px 0',
            fontSize: '16px',
            border: '1px solid #333',
            backgroundColor: '#fff',
            borderRadius: '4px'
          }}>
            Edit Cards
          </button>
        </Link>
      </div>
    </div>
  );
}
