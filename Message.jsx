import React, { useState } from 'react';

function Message() {
    const [message, setMessage] = useState('');
    const [chatMessages, setChatMessages] = useState([]);

    const provider = {
        name: 'Your Boyfriend',
        status: 'Ready to chat'
    };

    const getCurrentTime = () => {
        return new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleSend = (e) => {
        e.preventDefault();

        if (!message.trim()) return;

        const newMessage = {
            id: Date.now(),
            sender: 'client',
            type: 'text',
            text: message.trim(),
            time: getCurrentTime()
        };

        setChatMessages(prev => [...prev, newMessage]);
        setMessage('');
    };

    const handleSendLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return;
        }

        if (!window.confirm('Do you want to share your current location?')) {
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const newLocation = {
                    id: Date.now(),
                    sender: 'client',
                    type: 'location',
                    mapsLink: `https://www.google.com/maps?q=${latitude},${longitude}`,
                    time: getCurrentTime()
                };

                setChatMessages(prev => [...prev, newLocation]);
            },
            () => {
                alert('Unable to access your location. Please check your permissions.');
            }
        );
    };

    return (
        <div className="message-page">

            <div className="message-container">
                <div className="chat-header">
                    <div className="chat-avatar">B</div>

                    <div>
                        <h3>{provider.name}</h3>
                        <p>{provider.status}</p>
                    </div>
                </div>

                <div className="chat-messages">

                    {chatMessages.length === 0 ? (
                        <div className="empty-chat">
                            <h3>Start a Conversation</h3>
                            <p>
                                Send your first message to your rented boyfriend.
                            </p>
                        </div>
                    ) : (
                        chatMessages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`message-bubble ${
                                    msg.sender === 'client' ? 'sent' : 'received'
                                }`}
                            >

                                {msg.type === 'location' ? (
                                    <div className="location-message">
                                        <strong>Shared Location</strong>
                                        <a
                                            href={msg.mapsLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View Location
                                        </a>
                                    </div>
                                ) : (
                                    <p>{msg.text}</p>
                                )}

                                <span>{msg.time}</span>

                            </div>
                        ))
                    )}

                </div>

                <form className="chat-input-area" onSubmit={handleSend}>

                    <button
                        type="button"
                        className="location-button"
                        onClick={handleSendLocation}
                        title="Send my location"
                    >
                        
                    </button>

                    <input
                        type="text"
                        placeholder="Type your message..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />

                    <button type="submit" disabled={!message.trim()}>
                        Send
                    </button>

                </form>

            </div>

        </div>
    );
}

export default Message;
