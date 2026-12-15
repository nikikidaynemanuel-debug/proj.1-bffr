import React, { useState } from "react";

function Availability({ visible }) {
    const [availableDays, setAvailableDays] = useState([]);
    const [startTime, setStartTime] = useState("09:00");
    const [endTime, setEndTime] = useState("17:00");
    const [onlineEnabled, setOnlineEnabled] = useState(true);
    const [inPersonEnabled, setInPersonEnabled] = useState(false);
    const [availabilitySaved, setAvailabilitySaved] = useState(false);

    const sectionStyle = {
        backgroundColor: "#F7F4FC",
        padding: "18px",
        borderRadius: "12px",
        marginBottom: "20px"
    };

    return (
        <section style={{
            display: visible ? "block" : "none",
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "15px",
            marginTop: "25px"
        }}>
            <h2 style={{ color: "#51277D", marginTop: 0 }}>
                My Availability
            </h2>

            <p style={{ color: "#777" }}>
                Manage when clients can request your companionship services.
            </p>

            <div style={sectionStyle}>
                <h3 style={{ color: "#65368D", marginTop: 0 }}>
                    Available Days
                </h3>

                {[
                    "Monday", "Tuesday", "Wednesday", "Thursday",
                    "Friday", "Saturday", "Sunday"
                ].map(day => (
                    <label key={day} style={{
                        display: "block",
                        marginBottom: "10px",
                        color: "#51277D"
                    }}>
                        <input
                            type="checkbox"
                            checked={availableDays.includes(day)}
                            onChange={() => {
                                setAvailableDays(prev =>
                                    prev.includes(day)
                                        ? prev.filter(d => d !== day)
                                        : [...prev, day]
                                );
                                setAvailabilitySaved(false);
                            }}
                        />
                        {" "}{day}
                    </label>
                ))}
            </div>

            <div style={sectionStyle}>
                <h3 style={{ color: "#65368D", marginTop: 0 }}>
                    Available Hours
                </h3>

                <label>Start Time</label>
                <br />
                <input
                    type="time"
                    value={startTime}
                    onChange={e => {
                        setStartTime(e.target.value);
                        setAvailabilitySaved(false);
                    }}
                />

                <br /><br />

                <label>End Time</label>
                <br />
                <input
                    type="time"
                    value={endTime}
                    onChange={e => {
                        setEndTime(e.target.value);
                        setAvailabilitySaved(false);
                    }}
                />
            </div>

            <div style={sectionStyle}>
                <h3 style={{ color: "#65368D", marginTop: 0 }}>
                    Service Types
                </h3>

                <label style={{ display: "block", marginBottom: "12px" }}>
                    <input
                        type="checkbox"
                        checked={onlineEnabled}
                        onChange={e => {
                            setOnlineEnabled(e.target.checked);
                            setAvailabilitySaved(false);
                        }}
                    />
                    {" "}Online companionship
                </label>

                <label style={{ display: "block" }}>
                    <input
                        type="checkbox"
                        checked={inPersonEnabled}
                        onChange={e => {
                            setInPersonEnabled(e.target.checked);
                            setAvailabilitySaved(false);
                        }}
                    />
                    {" "}In-person companionship
                </label>
            </div>

            <button
                onClick={() => setAvailabilitySaved(true)}
                style={{
                    backgroundColor: "#7546A0",
                    color: "white",
                    padding: "12px 25px",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                }}
            >
                Save Availability
            </button>

            {availabilitySaved && (
                <p style={{ color: "green", marginTop: "15px" }}>
                    Availability settings saved for this session!
                </p>
            )}
        </section>
    );
}

export default Availability;