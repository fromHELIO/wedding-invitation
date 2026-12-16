import { useState } from 'react';
import './App.css';

// Replace with your deployed Google Apps Script Web App URL
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxhUoAmDSeozihKoUWJYpzUWqDtkBAEQMd37VewZhUZfrlqGbaZfi4uliYKzS8dwpBssA/exec';

export default function App() {
  const [nameInput, setNameInput] = useState('');
  const [step, setStep] = useState('search'); // 'search' | 'rsvp' | 'already_rsvpd' | 'not_found' | 'confirmed'
  const [guestData, setGuestData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckName = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${SCRIPT_URL}?name=${encodeURIComponent(nameInput.trim())}`
      );
      const data = await response.json();

      if (data.status === 'found') {
        setGuestData(data);
        if (data.rsvp) {
          setStep('already_rsvpd');
        } else {
          setStep('rsvp');
        }
      } else if (data.status === 'not_found') {
        setStep('not_found');
      } else {
        setError('Unable to verify guest list at the moment. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRsvpSubmit = async (choice) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          name: guestData.name,
          rsvp: choice,
        }),
      });

      const data = await response.json();

      if (data.status === 'updated') {
        setGuestData({ ...guestData, rsvp: data.rsvp });
        setStep('confirmed');
      } else if (data.status === 'already_rsvpd') {
        setGuestData({ ...guestData, rsvp: data.rsvp });
        setStep('already_rsvpd');
      } else {
        setError('Something went wrong recording your response.');
      }
    } catch (err) {
      setError('Failed to submit RSVP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setNameInput('');
    setGuestData(null);
    setError('');
    setStep('search');
  };

  return (
    <div className="invitation-wrapper">
      <div className="invitation-card">
        <p className="subtitle">TOGETHER WITH THEIR FAMILIES</p>
        <h1 className="couple-names">Eann & Alexandra</h1>
        <p className="event-details">Thursday, March 18th 2027 • Belleza Farm</p>

        <div className="divider"></div>

        {error && <p className="error-message">{error}</p>}

        {/* STEP 1: Enter Name */}
        {step === 'search' && (
          <form onSubmit={handleCheckName} className="rsvp-form">
            <p className="prompt-text">Please enter your full name to locate your invitation</p>
            <input
              type="text"
              placeholder="e.g., Eleanor Vance"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              disabled={loading}
              className="name-input"
              required
            />
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Checking Guest List...' : 'Find My Invitation'}
            </button>
          </form>
        )}

        {/* STEP 2: Name Found & Not Yet RSVPd */}
        {step === 'rsvp' && guestData && (
          <div className="response-section">
            <p className="greeting">Dearest {guestData.name},</p>
            <p className="prompt-text">Will you be able to join us in celebrating our marriage?</p>
            <div className="button-group">
              <button
                onClick={() => handleRsvpSubmit('YES')}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Saving...' : 'Joyfully Accept'}
              </button>
              <button
                onClick={() => handleRsvpSubmit('NO')}
                disabled={loading}
                className="btn-outline"
              >
                {loading ? 'Saving...' : 'Regretfully Decline'}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3A: Already RSVPd */}
        {step === 'already_rsvpd' && guestData && (
          <div className="response-section">
            <p className="greeting">Welcome back, {guestData.name}.</p>
            <p className="prompt-text">
              You have already submitted your RSVP as: <strong>{guestData.rsvp}</strong>.
            </p>
            <p className="sub-note">We have your response recorded and look forward to celebrating!</p>
            <button onClick={resetForm} className="btn-link">
              Check another name
            </button>
          </div>
        )}

        {/* STEP 3B: Freshly Confirmed */}
        {step === 'confirmed' && guestData && (
          <div className="response-section">
            <p className="greeting">Thank you, {guestData.name}.</p>
            <p className="prompt-text">
              Your RSVP (<strong>{guestData.rsvp}</strong>) has been recorded on our guest list.
            </p>
            <button onClick={resetForm} className="btn-link">
              Return
            </button>
          </div>
        )}

        {/* STEP 3C: Polite Not Found */}
        {step === 'not_found' && (
          <div className="response-section">
            <p className="greeting">We apologize,</p>
            <p className="prompt-text">
              We could not find <em>"{nameInput}"</em> on our guest list. Please check the spelling of your full name or reach out to us directly if you believe this is an error.
            </p>
            <button onClick={resetForm} className="btn-outline">
              Try Another Name
            </button>
          </div>
        )}
      </div>
    </div>
  );
}