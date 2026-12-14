import React, { useEffect, useState } from "react";

function Bookings({ onBookingUpdated }) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const getProviderId = () => {
        const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

        return savedUser.id || savedUser.userId ||
            savedUser.user_id || savedUser._id;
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
                throw new Error(data.message || "Failed to load bookings.");
            }

            setBookings(Array.isArray(data) ? data : data.requests || []);
            setError("");
        } catch (err) {
            console.error("Fetch bookings error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const updateBooking = async (bookingId, newStatus) => {
        if (newStatus === "declined") {
            const confirmed = window.confirm(
                "Are you sure you want to decline this booking request?"
            );

            if (!confirmed) return;
        }

        try {
            setUpdatingId(bookingId);
            setError("");

            const response = await fetch(
                `http://localhost:5000/api/date-requests/${bookingId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update booking.");
            }

            setBookings(previous =>
                previous.map(booking =>
                    booking.id === bookingId
                        ? { ...booking, status: newStatus }
                        : booking
                )
            );

            // REFRESH THE SIDEBAR BOOKING COUNT
            if (onBookingUpdated) {
                await onBookingUpdated();
            }

        } catch (err) {
            console.error("Update booking error:", err);
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusStyle = (status) => {
        const normalizedStatus = (status || "pending").toLowerCase();

        if (normalizedStatus === "accepted") {
            return {
                backgroundColor: "#e6f7ed",
                color: "#21864b"
            };
        }

        if (normalizedStatus === "declined") {
            return {
                backgroundColor: "#fdeaea",
                color: "#c0392b"
            };
        }

        return {
            backgroundColor: "#fff4dc",
            color: "#a66b00"
        };
    };

    return (
        <section style={{
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "15px",
            marginTop: "25px"
        }}>
            <h2 style={{ color: "#51277D", marginTop: 0 }}>
                My Bookings
            </h2>

            <p style={{ color: "#777" }}>
                Manage your incoming booking requests here.
            </p>

            {loading && <p>Loading bookings...</p>}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {!loading && !error && bookings.length === 0 && (
                <p style={{ color: "#999", fontSize: "14px" }}>
                    No booking requests yet.
                </p>
            )}

            {!loading && bookings.map((booking) => {
                const status = (booking.status || "pending").toLowerCase();

                return (
                    <div
                        key={booking.id}
                        style={{
                            border: "1px solid #eee",
                            borderRadius: "12px",
                            padding: "18px",
                            marginTop: "15px"
                        }}
                    >
                        <h3 style={{
                            color: "#51277D",
                            marginTop: 0
                        }}>
                            Booking Request
                        </h3>

                        <p><strong>Client ID:</strong> {booking.client_id}</p>
                        <p><strong>Date:</strong> {booking.date}</p>
                        <p><strong>Time:</strong> {booking.time}</p>
                        <p><strong>Activity:</strong> {booking.activity || "Not specified"}</p>
                        <p><strong>Location:</strong> {booking.location || "Not specified"}</p>
                        <p><strong>Notes:</strong> {booking.notes || "None"}</p>

                        <p>
                            <strong>Status: </strong>
                            <span style={{
                                ...getStatusStyle(status),
                                padding: "5px 12px",
                                borderRadius: "20px",
                                fontSize: "13px",
                                fontWeight: "bold",
                                textTransform: "capitalize"
                            }}>
                                {status}
                            </span>
                        </p>

                        {status === "pending" && (
                            <div style={{
                                display: "flex",
                                gap: "10px",
                                marginTop: "18px",
                                flexWrap: "wrap"
                            }}>
                                <button
                                    onClick={() => updateBooking(booking.id, "accepted")}
                                    disabled={updatingId === booking.id}
                                    style={{
                                        backgroundColor: "#51277D",
                                        color: "white",
                                        border: "none",
                                        padding: "10px 22px",
                                        borderRadius: "8px",
                                        cursor: "pointer",
                                        fontWeight: "bold"
                                    }}
                                >
                                    {updatingId === booking.id ? "Updating..." : "Accept"}
                                </button>

                                <button
                                    onClick={() => updateBooking(booking.id, "declined")}
                                    disabled={updatingId === booking.id}
                                    style={{
                                        backgroundColor: "#fff",
                                        color: "#c0392b",
                                        border: "1px solid #c0392b",
                                        padding: "10px 22px",
                                        borderRadius: "8px",
                                        cursor: "pointer",
                                        fontWeight: "bold"
                                    }}
                                >
                                    Decline
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}
        </section>
    );
}

export default Bookings;