import React, { useState, useEffect } from "react";

function Calendar({ onClose }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const getProviderId = () => {
        const savedUser = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        return savedUser.id ||
            savedUser.userId ||
            savedUser.user_id ||
            savedUser._id;
    };

    const fetchBookings = async () => {
        try {
            const providerId = getProviderId();

            if (!providerId) {
                throw new Error("Provider account not found. Please log in again.");
            }

            const response = await fetch(
                `http://localhost:5000/api/date-requests?provider_id=${encodeURIComponent(providerId)}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load calendar bookings.");
            }

            const allBookings = Array.isArray(data)
                ? data
                : data.requests || [];

            const acceptedBookings = allBookings.filter(
                booking =>
                    (booking.status || "").toLowerCase() === "accepted"
            );

            setBookings(acceptedBookings);
            setError("");

        } catch (err) {
            console.error("Calendar error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthName = currentDate.toLocaleString("default", {
        month: "long"
    });

    const previousMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const formatDate = (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");

        return `${y}-${m}-${d}`;
    };

    const selectedDateString = formatDate(selectedDate);

    const selectedBookings = bookings.filter(
        booking => String(booking.date).slice(0, 10) === selectedDateString
    );

    const hasBooking = (day) => {
        const dateString = formatDate(
            new Date(year, month, day)
        );

        return bookings.some(
            booking =>
                String(booking.date).slice(0, 10) === dateString
        );
    };

    return (
        <div style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 1000
        }}>
            <section style={{
                backgroundColor: "white",
                padding: "25px",
                borderRadius: "15px",
                width: "100%",
                maxWidth: "750px",
                maxHeight: "85vh",
                overflowY: "auto",
                boxSizing: "border-box"
            }}>

                <div style={{
                    display: "flex",
                    justifyContent: "flex-end"
                }}>
                    <button onClick={onClose}>
                        ✕ Close
                    </button>
                </div>

                <h2 style={{ color: "#51277D" }}>
                    My Calendar
                </h2>

                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                }}>
                    <button onClick={previousMonth}>←</button>

                    <h3>{monthName} {year}</h3>

                    <button onClick={nextMonth}>→</button>
                </div>

                {loading && <p>Loading calendar bookings...</p>}

                {error && (
                    <p style={{ color: "red" }}>{error}</p>
                )}

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: "8px",
                    textAlign: "center"
                }}>

                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                        <strong key={day}>{day}</strong>
                    ))}

                    {Array.from({ length: firstDay }).map((_, index) => (
                        <div key={`empty-${index}`} />
                    ))}

                    {Array.from({ length: daysInMonth }).map((_, index) => {
                        const day = index + 1;

                        const date = new Date(year, month, day);

                        const isSelected =
                            formatDate(selectedDate) === formatDate(date);

                        const hasAcceptedBooking = hasBooking(day);

                        return (
                            <button
                                key={day}
                                onClick={() => setSelectedDate(date)}
                                style={{
                                    padding: "12px 5px",
                                    minHeight: "48px",
                                    border: isSelected
                                        ? "2px solid #51277D"
                                        : "1px solid transparent",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    backgroundColor: isSelected
                                        ? "#8B5CF6"
                                        : hasAcceptedBooking
                                            ? "#E9D5FF"
                                            : "#F3F0F8",
                                    color: isSelected ? "white" : "#333",
                                    fontWeight: hasAcceptedBooking
                                        ? "bold"
                                        : "normal",
                                    position: "relative"
                                }}
                            >
                                {day}

                                {hasAcceptedBooking && (
                                    <span style={{
                                        display: "block",
                                        fontSize: "10px",
                                        color: isSelected ? "white" : "#51277D"
                                    }}>
                                        ●
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div style={{
                    marginTop: "20px",
                    padding: "18px",
                    backgroundColor: "#F9F7FC",
                    borderRadius: "12px"
                }}>
                    <h3 style={{ color: "#51277D" }}>
                        {selectedDate.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric"
                        })}
                    </h3>

                    {selectedBookings.length === 0 ? (
                        <p style={{ color: "#999" }}>
                            No accepted bookings on this date.
                        </p>
                    ) : (
                        selectedBookings.map(booking => (
                            <div
                                key={booking.id}
                                style={{
                                    backgroundColor: "white",
                                    padding: "15px",
                                    borderRadius: "10px",
                                    borderLeft: "4px solid #8B5CF6",
                                    marginTop: "12px"
                                }}
                            >
                                <h4 style={{
                                    color: "#51277D",
                                    marginTop: 0
                                }}>
                                    {booking.activity || "Date Booking"}
                                </h4>

                                <p>
                                    <strong>Client ID:</strong>{" "}
                                    {booking.client_id}
                                </p>

                                <p>
                                    <strong>Time:</strong>{" "}
                                    {booking.time}
                                </p>

                                <p>
                                    <strong>Location:</strong>{" "}
                                    {booking.location || "Not specified"}
                                </p>

                                <p>
                                    <strong>Notes:</strong>{" "}
                                    {booking.notes || "None"}
                                </p>

                                <span style={{
                                    backgroundColor: "#E6F7ED",
                                    color: "#21864B",
                                    padding: "5px 12px",
                                    borderRadius: "20px",
                                    fontSize: "12px",
                                    fontWeight: "bold"
                                }}>
                                    Accepted
                                </span>
                            </div>
                        ))
                    )}
                </div>

                <div style={{
                    marginTop: "15px",
                    fontSize: "12px",
                    color: "#777"
                }}>
                    <span style={{ color: "#8B5CF6" }}>●</span>
                    {" "}Dates with accepted bookings
                </div>

            </section>
        </div>
    );
}

export default Calendar;