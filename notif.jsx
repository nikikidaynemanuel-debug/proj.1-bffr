import React, { useEffect, useState } from "react";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const getUserId = () => {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        return user.id || user.userId || user.user_id || user._id;
    };

    const fetchNotifications = async () => {
        try {
            const userId = getUserId();

            if (!userId) {
                throw new Error("Client account not found. Please log in again.");
            }

            const response = await fetch(
                http://localhost:5000/api/notifications?user_id=${encodeURIComponent(userId)}
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not load notifications.");
            }

            setNotifications(Array.isArray(data) ? data : []);
            setError("");
        } catch (err) {
            console.error("Notifications error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();

        const interval = setInterval(fetchNotifications, 10000);

        return () => clearInterval(interval);
    }, []);

    const markAsRead = async (notificationId) => {
        try {
            const userId = getUserId();

            const response = await fetch(
                http://localhost:5000/api/notifications/${notificationId}/read,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        user_id: userId
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update notification.");
            }

            setNotifications(previous =>
                previous.map(notification =>
                    notification.id === notificationId
                        ? { ...notification, is_read: 1 }
                        : notification
                )
            );
        } catch (err) {
            console.error("Mark as read error:", err);
            setError(err.message);
        }
    };

    const unreadCount = notifications.filter(
        notification => !notification.is_read
    ).length;

    return (
        <section style={{
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "15px",
            marginTop: "25px"
        }}>
            <h2 style={{
                color: "#51277D",
                marginTop: 0
            }}>
                Notifications
                {unreadCount > 0 && (
                    <span style={{
                        backgroundColor: "#51277D",
                        color: "white",
                        borderRadius: "20px",
                        padding: "4px 10px",
                        fontSize: "12px",
                        marginLeft: "10px"
                    }}>
                        {unreadCount} new
                    </span>
                )}
            </h2>

            {loading && <p>Loading notifications...</p>}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {!loading && notifications.length === 0 && !error && (
                <p style={{ color: "#999", fontSize: "14px" }}>
                    You don't have any notifications yet.
                </p>
            )}

            {notifications.map(notification => (
                <div
                    key={notification.id}
                    onClick={() => {
                        if (!notification.is_read) {
                            markAsRead(notification.id);
                        }
                    }}
                    style={{
                        padding: "15px",
                        marginTop: "12px",
                        borderRadius: "10px",
                        border: "1px solid #eee",
                        backgroundColor: notification.is_read
                            ? "#fff"
                            : "#f6f0fc",
                        cursor: notification.is_read ? "default" : "pointer"
                    }}
                >
                    <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "10px"
                    }}>
                        <strong style={{ color: "#51277D" }}>
                            {notification.title}
                        </strong>

                        {!notification.is_read && (
                            <span style={{
                                color: "#8052B5",
                                fontSize: "12px",
                                fontWeight: "bold"
                            }}>
                                NEW
                            </span>
                        )}
                    </div>

                    <p style={{
                        color: "#555",
                        fontSize: "14px",
                        marginBottom: 0
                    }}>
                        {notification.message}
                    </p>

                    <small style={{
                        color: "#999",
                        display: "block",
                        marginTop: "10px"
                    }}>
                        {notification.created_at}
                    </small>
                </div>
            ))}
        </section>
    );
}

export default Notifications;