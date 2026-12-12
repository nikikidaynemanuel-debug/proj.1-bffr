import React, { useState } from 'react';

function BookingForm({ initialPromoCode = '' }) {
  const [providerName, setProviderName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [activity, setActivity] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [promoCode, setPromoCode] = useState(initialPromoCode);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      const savedBookings = JSON.parse(localStorage.getItem('bookingRequests') || '[]');
      if (!Array.isArray(savedBookings)) {
        throw new Error('Saved booking data is invalid.');
      }

      const booking = {
        id: `${Date.now()}`,
        providerName: providerName.trim(),
        date,
        time,
        activity,
        location: location.trim(),
        notes: notes.trim(),
        promoCode: promoCode.trim().toUpperCase(),
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      localStorage.setItem('bookingRequests', JSON.stringify([...savedBookings, booking]));
      setMessage('Your booking request has been saved.');
      setProviderName('');
      setDate('');
      setTime('');
      setActivity('');
      setLocation('');
      setNotes('');
      setPromoCode('');
    } catch (submitError) {
      setError(submitError.message || 'Could not save your booking request.');
    }
  };

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <div className="booking-field">
        <label htmlFor="booking-provider">Boyfriend's name *</label>
        <input
          id="booking-provider"
          type="text"
          value={providerName}
          onChange={(event) => setProviderName(event.target.value)}
          required
        />
      </div>

      <div className="booking-field">
        <label htmlFor="booking-date">Date *</label>
        <input
          id="booking-date"
          type="date"
          min={minDate}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </div>

      <div className="booking-field">
        <label htmlFor="booking-time">Time *</label>
        <input
          id="booking-time"
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          required
        />
      </div>

      <div className="booking-field">
        <label htmlFor="booking-activity">Activity *</label>
        <select
          id="booking-activity"
          value={activity}
          onChange={(event) => setActivity(event.target.value)}
          required
        >
          <option value="">Choose an activity</option>
          <option value="Cafe Date">Cafe Date</option>
          <option value="Movie Date">Movie Date</option>
          <option value="Mall Date">Mall Date</option>
          <option value="Food Trip">Food Trip</option>
          <option value="Walking Date">Walking Date</option>
          <option value="Study Date">Study Date</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="booking-field">
        <label htmlFor="booking-location">Preferred location</label>
        <input
          id="booking-location"
          type="text"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Where would you like to meet?"
        />
      </div>

      <div className="booking-field">
        <label htmlFor="booking-promo">Promo code</label>
        <input
          id="booking-promo"
          type="text"
          value={promoCode}
          onChange={(event) => setPromoCode(event.target.value)}
          placeholder="Optional"
        />
      </div>

      <div className="booking-field">
        <label htmlFor="booking-notes">Additional details</label>
        <textarea
          id="booking-notes"
          rows="4"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Anything else we should know?"
        />
      </div>

      {error && <p className="booking-feedback booking-error" role="alert">{error}</p>}
      {message && <p className="booking-feedback" role="status">{message}</p>}

      <button type="submit">Submit booking request</button>
      <p className="booking-note">This demo saves your request in this browser only.</p>
    </form>
  );
}

export default BookingForm;