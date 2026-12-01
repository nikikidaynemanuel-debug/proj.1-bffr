
import React, { useState } from 'react';

function SetDate() {
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [activity, setActivity] = useState('');
    const [location, setLocation] = useState('');
    const [notes, setNotes] = useState('');

    const today = new Date();
    const minDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-');

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!date || !time || !activity) {
            alert('Please fill in the required fields.');
            return;
        }

        const bookingRequest = {
            date,
            time,
            activity,
            location,
            notes,
            status: 'Pending',
            createdAt: new Date().toISOString()
        };

        const existingRequests = JSON.parse(
            localStorage.getItem('dateRequests') || '[]'
        );

        existingRequests.push(bookingRequest);

        localStorage.setItem(
            'dateRequests',
            JSON.stringify(existingRequests)
        );

        alert('Your date request has been submitted!');

        setDate('');
        setTime('');
        setActivity('');
        setLocation('');
        setNotes('');
    };

    return (
        <div className="setdate-container">
            <div className="setdate-header">
                <h2>Plan Your Date</h2>
                <p>
                    Choose your preferred date and let your
                    boyfriend know about your plans.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="setdate-form">

                <div className="setdate-field">
                    <label htmlFor="preferred-date">
                        Preferred Date *
                    </label>

                    <input
                        type="date"
                        id="preferred-date"
                        min={minDate}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />
                </div>

                <div className="setdate-field">
                    <label htmlFor="preferred-time">
                        Preferred Time *
                    </label>

                    <input
                        type="time"
                        id="preferred-time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        required
                    />
                </div>

                <div className="setdate-field">
                    <label htmlFor="date-activity">
                        What would you like to do? *
                    </label>

                    <select
                        id="date-activity"
                        value={activity}
                        onChange={(e) => setActivity(e.target.value)}
                        required
                    >
                        <option value="">Select an activity</option>
                        <option value="Cafe Date">Cafe Date</option>
                        <option value="Movie Date">Movie Date</option>
                        <option value="Mall Date">Mall Date</option>
                        <option value="Food Trip">Food Trip</option>
                        <option value="Walking Date">Walking Date</option>
                        <option value="Gaming">Gaming</option>
                        <option value="Study Date">Study Date</option>
                        <option value="Travel / Adventure">
                            Travel / Adventure
                        </option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div className="setdate-field">
                    <label htmlFor="date-location">
                        Preferred Location
                    </label>

                    <input
                        type="text"
                        id="date-location"
                        placeholder="Enter your preferred place"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                    />
                </div>

                <div className="setdate-field">
                    <label htmlFor="date-notes">
                        Additional Details
                    </label>

                    <textarea
                        id="date-notes"
                        placeholder="Tell him more about your planned date..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows="4"
                    />
                </div>

                <button
                    type="submit"
                    className="setdate-submit"
                >
                    Send Date Request
                </button>

            </form>
        </div>
    );
}

export default SetDate;
