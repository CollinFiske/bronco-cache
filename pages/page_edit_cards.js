// pages/edit-cards.js
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function EditCardsPage() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showDeleteSubjectModal, setShowDeleteSubjectModal] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showEditCardModal, setShowEditCardModal] = useState(false);
  const [showCardMenu, setShowCardMenu] = useState(null);

  // Form states
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectDesc, setNewSubjectDesc] = useState('');
  const [cardForm, setCardForm] = useState({ question: '', answer: '', question_image: '', answer_image: '' });
  const [editingCardId, setEditingCardId] = useState(null);

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubjectId) {
      fetchCards(selectedSubjectId);
    }
  }, [selectedSubjectId]);

  const fetchSubjects = async () => {
    try {
      const response = await fetch('/api/subjects');
      if (!response.ok) throw new Error('Failed to fetch subjects');
      const data = await response.json();
      setSubjects(data);
      if (data.length > 0) {
        setSelectedSubjectId(data[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCards = async (subjectId) => {
    try {
      const response = await fetch(`/api/cards?subject_id=${subjectId}`);
      if (!response.ok) throw new Error('Failed to fetch cards');
      const data = await response.json();
      setCards(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddSubject = async () => {
    if (!newSubjectName.trim()) {
      alert('Subject name is required');
      return;
    }

    try {
      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newSubjectName,
          description: newSubjectDesc
        })
      });

      if (!response.ok) throw new Error('Failed to add subject');
      setNewSubjectName('');
      setNewSubjectDesc('');
      setShowAddSubjectModal(false);
      fetchSubjects();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleDeleteSubject = async () => {
    try {
      const response = await fetch(`/api/subjects?id=${selectedSubjectId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete subject');
      setShowDeleteSubjectModal(false);
      fetchSubjects();
      setSelectedSubjectId(null);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleAddCard = async () => {
    if (!cardForm.question.trim() || !cardForm.answer.trim()) {
      alert('Question and answer are required');
      return;
    }

    try {
      const response = await fetch('/api/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject_id: selectedSubjectId,
          ...cardForm
        })
      });

      if (!response.ok) throw new Error('Failed to add card');
      setCardForm({ question: '', answer: '', question_image: '', answer_image: '' });
      setShowAddCardModal(false);
      if (selectedSubjectId) fetchCards(selectedSubjectId);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleUpdateCard = async () => {
    try {
      const response = await fetch(`/api/cards?id=${editingCardId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cardForm)
      });

      if (!response.ok) throw new Error('Failed to update card');
      setCardForm({ question: '', answer: '', question_image: '', answer_image: '' });
      setEditingCardId(null);
      setShowEditCardModal(false);
      setShowCardMenu(null);
      if (selectedSubjectId) fetchCards(selectedSubjectId);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleDeleteCard = async (cardId) => {
    if (!confirm('Are you sure you want to delete this card?')) return;

    try {
      const response = await fetch(`/api/cards?id=${cardId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete card');
      setShowCardMenu(null);
      if (selectedSubjectId) fetchCards(selectedSubjectId);
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleEditCard = (card) => {
    setEditingCardId(card.id);
    setCardForm({
      question: card.question,
      answer: card.answer,
      question_image: card.question_image || '',
      answer_image: card.answer_image || ''
    });
    setShowEditCardModal(true);
    setShowCardMenu(null);
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '900px', margin: '0 auto' }}>
      <h1>Edit Cards</h1>

      {error && <div style={{ color: 'red', marginBottom: '20px' }}>Error: {error}</div>}

      {/* Subject Selector */}
      <div style={{ marginBottom: '20px' }}>
        <label>
          <strong>Select Subject:</strong>
          <select
            value={selectedSubjectId || ''}
            onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
            style={{
              display: 'block',
              width: '100%',
              padding: '8px',
              marginTop: '5px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
          >
            <option value="">-- Select a subject --</option>
            {subjects.map(subject => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Add/Delete Subject Buttons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button
          onClick={() => setShowAddSubjectModal(true)}
          style={{
            flex: 1,
            padding: '10px',
            border: '1px solid #333',
            backgroundColor: '#fff',
            cursor: 'pointer',
            borderRadius: '4px'
          }}
        >
          + Add Subject
        </button>
        <button
          onClick={() => setShowDeleteSubjectModal(true)}
          disabled={!selectedSubjectId}
          style={{
            flex: 1,
            padding: '10px',
            border: '1px solid #333',
            backgroundColor: '#fff',
            cursor: selectedSubjectId ? 'pointer' : 'not-allowed',
            borderRadius: '4px',
            opacity: selectedSubjectId ? 1 : 0.5
          }}
        >
          - Delete Subject
        </button>
      </div>

      {/* Add Card Button */}
      <button
        onClick={() => {
          setCardForm({ question: '', answer: '', question_image: '', answer_image: '' });
          setShowAddCardModal(true);
        }}
        disabled={!selectedSubjectId}
        style={{
          width: '100%',
          padding: '15px',
          fontSize: '16px',
          backgroundColor: selectedSubjectId ? '#333' : '#ccc',
          color: 'white',
          border: 'none',
          cursor: selectedSubjectId ? 'pointer' : 'not-allowed',
          borderRadius: '4px',
          marginBottom: '20px'
        }}
      >
        + Add Card
      </button>

      {/* Cards Preview */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '15px' }}>Cards ({cards.length})</h2>
        {cards.length === 0 ? (
          <p>No cards in this subject</p>
        ) : (
          cards.map(card => (
            <div
              key={card.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                border: '1px solid #ddd',
                padding: '15px',
                marginBottom: '10px',
                borderRadius: '4px',
                backgroundColor: '#fafafa',
                position: 'relative'
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ flex: 1 }}>
                    <small style={{ color: '#666' }}>Q:</small>
                    <p style={{ margin: '5px 0' }}>{card.question}</p>
                  </div>
                  <div style={{ flex: 1 }}>
                    <small style={{ color: '#666' }}>A:</small>
                    <p style={{ margin: '5px 0' }}>{card.answer}</p>
                  </div>
                </div>
              </div>
              <div style={{ position: 'relative', marginLeft: '15px' }}>
                <button
                  onClick={() => setShowCardMenu(showCardMenu === card.id ? null : card.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '20px',
                    cursor: 'pointer',
                    padding: '0 10px'
                  }}
                >
                  ⋯
                </button>
                {showCardMenu === card.id && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '30px',
                    backgroundColor: 'white',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    zIndex: 10
                  }}>
                    <button
                      onClick={() => handleEditCard(card)}
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '10px 15px',
                        border: 'none',
                        background: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCard(card.id)}
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '10px 15px',
                        border: 'none',
                        background: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: 'red'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Link href="/">
        <button style={{
          width: '100%',
          padding: '10px',
          border: '1px solid #333',
          backgroundColor: '#fff',
          cursor: 'pointer',
          borderRadius: '4px'
        }}>
          Back to Home
        </button>
      </Link>

      {/* ADD SUBJECT MODAL */}
      {showAddSubjectModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            minWidth: '300px'
          }}>
            <h2>Add New Subject</h2>
            <input
              type="text"
              placeholder="Subject name"
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newSubjectDesc}
              onChange={(e) => setNewSubjectDesc(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '15px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleAddSubject}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#333',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '4px'
                }}
              >
                Add
              </button>
              <button
                onClick={() => setShowAddSubjectModal(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  border: '1px solid #333',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                  borderRadius: '4px'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE SUBJECT MODAL */}
      {showDeleteSubjectModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            minWidth: '300px'
          }}>
            <h2>Delete Subject?</h2>
            <p>Are you sure you want to delete this subject?</p>
            <label style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
              <input
                type="checkbox"
                id="confirmDelete"
                style={{ marginRight: '10px' }}
              />
              <span>Yes, I'm sure</span>
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleDeleteSubject}
                disabled={!document.getElementById('confirmDelete')?.checked}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#ff4444',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '4px'
                }}
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteSubjectModal(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  border: '1px solid #333',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                  borderRadius: '4px'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD/EDIT CARD MODAL */}
      {(showAddCardModal || showEditCardModal) && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            minWidth: '400px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2>{showEditCardModal ? 'Edit Card' : 'Add New Card'}</h2>
            <textarea
              placeholder="Question"
              value={cardForm.question}
              onChange={(e) => setCardForm({ ...cardForm, question: e.target.value })}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                boxSizing: 'border-box',
                minHeight: '100px',
                fontFamily: 'Arial, sans-serif'
              }}
            />
            <textarea
              placeholder="Answer"
              value={cardForm.answer}
              onChange={(e) => setCardForm({ ...cardForm, answer: e.target.value })}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                boxSizing: 'border-box',
                minHeight: '100px',
                fontFamily: 'Arial, sans-serif'
              }}
            />
            <input
              type="text"
              placeholder="Question image URL (optional)"
              value={cardForm.question_image}
              onChange={(e) => setCardForm({ ...cardForm, question_image: e.target.value })}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '10px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
            <input
              type="text"
              placeholder="Answer image URL (optional)"
              value={cardForm.answer_image}
              onChange={(e) => setCardForm({ ...cardForm, answer_image: e.target.value })}
              style={{
                width: '100%',
                padding: '8px',
                marginBottom: '15px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={showEditCardModal ? handleUpdateCard : handleAddCard}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#333',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '4px'
                }}
              >
                {showEditCardModal ? 'Update' : 'Add'} Card
              </button>
              <button
                onClick={() => {
                  setShowAddCardModal(false);
                  setShowEditCardModal(false);
                  setCardForm({ question: '', answer: '', question_image: '', answer_image: '' });
                  setEditingCardId(null);
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  border: '1px solid #333',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                  borderRadius: '4px'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
