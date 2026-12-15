import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Message from "../components/MessageBoth";
import Calendar from "../components/Calendar";
import Availability from "../components/Availability";
import DashboardCards from "../components/DashboardCards";
import Bookings from "../components/Bookings";

function HomeProvider() {
    const [greeting, setGreeting] = useState("");
    const [username, setUsername] = useState("Provider");
    const [activeSection, setActiveSection] = useState("dashboard");
    const [selectedClient, setSelectedClient] = useState(
        localStorage.getItem("chatPartnerUsername") || ""
    );
    const [clients, setClients] = useState([]);
    const [loadingClients, setLoadingClients] = useState(false);
    const [clientError, setClientError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const hour = new Date().getHours();

        setGreeting(
            hour < 12
                ? "Good Morning"
                : hour < 18
                ? "Good Afternoon"
                : "Good Evening"
        );

        try {
            const storedUser = JSON.parse(
                localStorage.getItem("user") || "null"
            );

            if (storedUser) {
                setUsername(storedUser.username || "Provider");
            }
        } catch (error) {
            console.error("Unable to read user information:", error);
        }
    }, []);

    const loadClients = async () => {
        const providerUsername =
            JSON.parse(localStorage.getItem("user") || "{}").username ||
            localStorage.getItem("username");

        if (!providerUsername) {
            setClientError("Please log in again.");
            return;
        }

        setLoadingClients(true);
        setClientError("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/provider/${encodeURIComponent(providerUsername)}/clients`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not load clients.");
            }

            setClients(data);
        } catch (error) {
            console.error("Client loading error:", error);
            setClientError(error.message);
        } finally {
            setLoadingClients(false);
        }
    };

    const openConversation = (clientUsername) => {
        setSelectedClient(clientUsername);

        localStorage.setItem("chatPartnerUsername", clientUsername);
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("username");
        localStorage.removeItem("token");
        localStorage.removeItem("chatPartnerUsername");
        navigate("/");
    };

    const showSection = (section) => {
        setActiveSection(section);

        if (section === "messages") {
            loadClients();
        }
    };

    const sidebarButton = (section) => ({
        width: "100%",
        padding: "13px 16px",
        border: "none",
        borderRadius: "10px",
        backgroundColor:
            activeSection === section ? "#7546A0" : "transparent",
        color: "#E9DDF8",
        textAlign: "left",
        fontSize: "15px",
        cursor: "pointer",
        marginBottom: "6px"
    });

    return (
        <div style={{
            display: "flex",
            minHeight: "100vh",
            backgroundColor: "#F7F4FC",
            fontFamily: "Arial, sans-serif"
        }}>

            {/* SIDEBAR */}
            <aside style={{
                width: "250px",
                minHeight: "100vh",
                backgroundColor: "#51277D",
                color: "white",
                padding: "25px 18px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                flexShrink: 0
            }}>

                <h2 style={{
                    fontSize: "27px",
                    marginBottom: "40px",
                    paddingLeft: "10px"
                }}>
                    Boyfriend 4 Rent💖💕
                </h2>

                <p style={{
                    color: "#CDB6E5",
                    fontSize: "12px",
                    paddingLeft: "12px",
                    marginBottom: "15px",
                    letterSpacing: "1px"
                }}>
                    PROVIDER MENU
                </p>

                <button
                    style={sidebarButton("dashboard")}
                    onClick={() => showSection("dashboard")}
                >
                    ▣ Dashboard
                </button>

                <button
                    style={{
                        ...sidebarButton("profile"),
                        backgroundColor: "transparent"
                    }}
                    onClick={() => navigate("/profile-provider")}
                >
                    ◉ My Profile
                </button>

                <button
                    style={sidebarButton("messages")}
                    onClick={() => showSection("messages")}
                >
                    ✉ My Messages
                </button>

                <button
                    style={sidebarButton("bookings")}
                    onClick={() => showSection("bookings")}
                >
                    ▦ Bookings
                </button>

                <button
                    style={sidebarButton("calendar")}
                    onClick={() => showSection("calendar")}
                >
                    ▤ My Calendar
                </button>

                <button
                    style={sidebarButton("availability")}
                    onClick={() => showSection("availability")}
                >
                    ◷ Availability
                </button>

                <div style={{
                    marginTop: "auto",
                    paddingTop: "50px"
                }}>
                    <button
                        style={{
                            ...sidebarButton("logout"),
                            backgroundColor: "transparent",
                            color: "#FFD6D6"
                        }}
                        onClick={handleLogout}
                    >
                        ↪ Logout
                    </button>
                </div>

            </aside>

            <main style={{
                flex: 1,
                padding: "35px",
                minWidth: 0
            }}>

                {/* HEADER */}
                <header style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "35px",
                    flexWrap: "wrap",
                    gap: "15px"
                }}>
                    <div>
                        <h1 style={{
                            color: "#51277D",
                            margin: 0,
                            fontSize: "28px"
                        }}>
                            {greeting}, {username}!
                        </h1>

                        <p style={{
                            color: "#777",
                            marginTop: "8px"
                        }}>
                            Welcome to your provider dashboard.
                        </p>
                    </div>

                    <div style={{
                        backgroundColor: "white",
                        padding: "12px 20px",
                        borderRadius: "12px",
                        color: "#51277D",
                        fontWeight: "bold",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                    }}>
                        Provider Account
                    </div>
                </header>

                {activeSection === "dashboard" && (
                    <>
                        <section style={{
                            background: "linear-gradient(120deg, #7546A0, #A77BCB)",
                            color: "white",
                            padding: "30px",
                            borderRadius: "18px",
                            marginBottom: "25px"
                        }}>
                            <h2 style={{ marginTop: 0 }}>
                                Welcome to Boyfriend 4 Rent!
                            </h2>

                            <p style={{
                                lineHeight: "1.6",
                                marginBottom: 0
                            }}>
                                Manage your profile, communicate with clients,
                                and keep track of your companionship services
                                all in one place.
                            </p>
                        </section>

                        <DashboardCards
                            onMessages={() => showSection("messages")}
                            onBookings={() => showSection("bookings")}
                            onCalendar={() => showSection("calendar")}
                            onAvailability={() => showSection("availability")}
                        />
                    </>
                )}

                {activeSection === "messages" && (
                    <section style={{
                        backgroundColor: "white",
                        padding: "25px",
                        borderRadius: "15px",
                        marginTop: "25px"
                    }}>
                        <h2 style={{ color: "#51277D" }}>
                            My Messages
                        </h2>

                        <p style={{ color: "#777" }}>
                            Select a client to open your conversation.
                        </p>

                        {loadingClients && (
                            <p>Loading conversations...</p>
                        )}

                        {clientError && (
                            <p style={{ color: "red" }}>
                                {clientError}
                            </p>
                        )}

                        {!loadingClients && !clientError && clients.length === 0 && (
                            <p style={{ color: "#888" }}>
                                No clients have messaged you yet.
                            </p>
                        )}

                        <div style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                            marginBottom: "25px"
                        }}>
                            {clients.map((client) => (
                                <button
                                    key={client.username}
                                    onClick={() => openConversation(client.username)}
                                    style={{
                                        padding: "15px",
                                        borderRadius: "10px",
                                        border: selectedClient === client.username
                                            ? "2px solid #7546A0"
                                            : "1px solid #ddd",
                                        backgroundColor: selectedClient === client.username
                                            ? "#F3EAFB"
                                            : "white",
                                        textAlign: "left",
                                        cursor: "pointer",
                                        color: "#51277D",
                                        fontWeight: "bold"
                                    }}
                                >
                                    {client.full_name || client.username}
                                    <span style={{
                                        display: "block",
                                        color: "#888",
                                        fontSize: "13px",
                                        fontWeight: "normal",
                                        marginTop: "5px"
                                    }}>
                                        @{client.username}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {selectedClient && (
                            <>
                                <h3 style={{ color: "#51277D" }}>
                                    Chat with @{selectedClient}
                                </h3>

                                <Message
                                    key={selectedClient}
                                    partnerUsername={selectedClient}
                                />
                            </>
                        )}
                    </section>
                )}

                {activeSection === "bookings" && (
                    <Bookings />
                )}

                {activeSection === "calendar" && (
                    <Calendar
                        onClose={() => showSection("dashboard")}
                    />
                )}

                {activeSection === "availability" && (
                    <Availability visible={true} />
                )}

            </main>
        </div>
    );
}

export default HomeProvider;