// pages/study.js
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function StudyPage() {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionDone, setSessionDone] = useState(false);
  const [currentSubject, setCurrentSubject] = useState('');

  useEffect(() => {
    fetchSessionCards();
  }, []);

  const fetchSessionCards = async () => {
    try {
      const response = await fetch('/api/study-session');
      if (!response.ok) throw new Error('Failed to fetch session cards');
      const data = await response.json();
      
      if (data.sessionCards.length === 0) {
        setSessionDone(true);
        setCards([]);
      } else {
        setCards(data.sessionCards);
        // Fetch subject info for first card
        if (data.sessionCards.length > 0) {
          fetchSubjectName(data.sessionCards[0].subject_id);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjectName = async (subjectId) => {
    try {
      const response = await fetch(`/api/subjects?id=${subjectId}`);
      if (response.ok) {
        const subject = await response.json();
        setCurrentSubject(subject.name);
      }
    } catch (err) {
      console.error('Error fetching subject:', err);
    }
  };

  const handleReview = async (quality) => {
    try {
      const response = await fetch('/api/study-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: cards[currentIndex].id,
          quality: quality
        })
      });

      if (!response.ok) throw new Error('Failed to submit review');

      // Move to next card
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setIsFlipped(false);
        if (cards[currentIndex + 1]) {
          fetchSubjectName(cards[currentIndex + 1].subject_id);
        }
      } else {
        setSessionDone(true);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading study session...</div>;
  if (sessionDone) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h1>Study Session Complete!</h1>
        <p>Great work! You've reviewed all due cards.</p>
        <Link href="/">
          <button style={{ padding: '10px 20px', cursor: 'pointer' }}>Back to Home</button>
        </Link>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h1>No Cards to Study</h1>
        <p>You're all caught up!</p>
        <Link href="/">
          <button style={{ padding: '10px 20px', cursor: 'pointer' }}>Back to Home</button>
        </Link>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const progress = currentIndex + 1;
  const total = cards.length;

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      {/* Navbar */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '20px',
        borderBottom: '1px solid #ccc',
        paddingBottom: '15px'
      }}>
        <Link href="/">
          <button style={{ padding: '8px 16px', cursor: 'pointer' }}>← Home</button>
        </Link>
        <div style={{ textAlign: 'center' }}>
          <strong>{currentSubject}</strong>
        </div>
        <div style={{ textAlign: 'right' }}>
          <strong>Progress: {progress}/{total}</strong>
        </div>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '20px' }}>Error: {error}</div>}

      {/* Card Display */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        style={{
          border: '2px solid #333',
          padding: '40px',
          minHeight: '300px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isFlipped ? '#f0f0f0' : '#fff',
          marginBottom: '30px',
          borderRadius: '8px',
          position: 'relative',
          transition: 'all 0.3s ease'
        }}
      >
        {isFlipped ? (
          <>
            <div style={{ marginBottom: '20px', fontSize: '14px', color: '#666' }}>
              <small>ANSWER</small>
            </div>
            <div style={{ fontSize: '20px', marginBottom: '20px' }}>
              <strong>{currentCard.answer}</strong>
            </div>
            {currentCard.answer_image && (
              <img 
                src={currentCard.answer_image} 
                alt="answer" 
                style={{ maxWidth: '100%', maxHeight: '200px', marginTop: '20px' }}
              />
            )}
            <div style={{ marginTop: '20px', fontSize: '12px', color: '#999' }}>
              Click to flip back
            </div>
          </>
        ) : (
          <>
            <div style={{ marginBottom: '20px', fontSize: '14px', color: '#666' }}>
              <small>QUESTION</small>
            </div>
            <div style={{ fontSize: '20px', marginBottom: '20px' }}>
              <strong>{currentCard.question}</strong>
            </div>
            {currentCard.question_image && (
              <img 
                src={currentCard.question_image} 
                alt="question" 
                style={{ maxWidth: '100%', maxHeight: '200px', marginTop: '20px' }}
              />
            )}
            <div style={{ marginTop: '20px', fontSize: '12px', color: '#999' }}>
              Click to flip
            </div>
          </>
        )}
      </div>

      {/* Review Buttons */}
      {isFlipped && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
          <button
            onClick={() => handleReview(1)}
            style={{
              padding: '12px',
              backgroundColor: '#ff6b6b',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            Again
          </button>
          <button
            onClick={() => handleReview(2)}
            style={{
              padding: '12px',
              backgroundColor: '#ffa940',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            Hard
          </button>
          <button
            onClick={() => handleReview(3)}
            style={{
              padding: '12px',
              backgroundColor: '#69c0ff',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            Good
          </button>
          <button
            onClick={() => handleReview(4)}
            style={{
              padding: '12px',
              backgroundColor: '#52c41a',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            Easy
          </button>
        </div>
      )}
    </div>
  );
}
