// pages/new-session.js
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function NewSessionPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cardCount, setCardCount] = useState(0);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await fetch('/api/subjects');
      if (!response.ok) throw new Error('Failed to fetch subjects');
      const data = await response.json();
      setSubjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectToggle = async (subjectId) => {
    const newSelected = new Set(selectedSubjects);
    if (newSelected.has(subjectId)) {
      newSelected.delete(subjectId);
    } else {
      newSelected.add(subjectId);
    }
    setSelectedSubjects(newSelected);

    // Count total cards in selected subjects
    let total = 0;
    for (const sid of newSelected) {
      try {
        const response = await fetch(`/api/cards?subject_id=${sid}`);
        if (response.ok) {
          const cards = await response.json();
          total += cards.length;
        }
      } catch (err) {
        console.error('Error fetching cards:', err);
      }
    }
    setCardCount(total);
  };

  const handleStartSession = async () => {
    if (selectedSubjects.size === 0) {
      setError('Please select at least one subject');
      return;
    }

    try {
      const response = await fetch('/api/study-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectIds: Array.from(selectedSubjects)
        })
      });

      if (!response.ok) throw new Error('Failed to start session');
      router.push('/study');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading subjects...</div>;

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Start New Study Session</h1>

      {/* Meter */}
      <div style={{ 
        border: '1px solid #ccc', 
        padding: '15px', 
        marginBottom: '20px',
        backgroundColor: '#f9f9f9'
      }}>
        <p><strong>Subjects Selected:</strong> {selectedSubjects.size}</p>
        <p><strong>Cards to Study:</strong> {cardCount}</p>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '20px' }}>Error: {error}</div>}

      {/* Subject Selection */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '15px' }}>Select Subjects</h2>
        {subjects.length === 0 ? (
          <p>No subjects available. <Link href="/edit-cards"><button>Create one</button></Link></p>
        ) : (
          subjects.map(subject => (
            <div key={subject.id} style={{ marginBottom: '10px' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selectedSubjects.has(subject.id)}
                  onChange={() => handleSubjectToggle(subject.id)}
                  style={{ marginRight: '10px' }}
                />
                <span>
                  <strong>{subject.name}</strong>
                  {subject.description && <span> - {subject.description}</span>}
                </span>
              </label>
            </div>
          ))
        )}
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <Link href="/edit-cards">
          <button style={{ 
            flex: 1,
            padding: '12px',
            border: '1px solid #333',
            backgroundColor: '#fff',
            cursor: 'pointer',
            borderRadius: '4px'
          }}>
            Edit Cards
          </button>
        </Link>
        <button
          onClick={handleStartSession}
          disabled={selectedSubjects.size === 0}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: selectedSubjects.size === 0 ? '#ccc' : '#333',
            color: 'white',
            border: 'none',
            cursor: selectedSubjects.size === 0 ? 'not-allowed' : 'pointer',
            borderRadius: '4px'
          }}
        >
          Start Session
        </button>
      </div>

      <Link href="/">
        <button style={{
          width: '100%',
          padding: '10px',
          marginTop: '15px',
          border: '1px solid #333',
          backgroundColor: '#fff',
          cursor: 'pointer',
          borderRadius: '4px'
        }}>
          Back to Home
        </button>
      </Link>
    </div>
  );
}
