import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function RecoDate() {
    const navigate = useNavigate();

    const [provider, setProvider] = useState(null);
    const [availability, setAvailability] = useState(null);
    const [selectedDate, setSelectedDate] = useState("");
    const [error, setError] = useState("");

    const getAvailability = () => {
        const savedProvider = localStorage.getItem("selectedProvider");

        if (!savedProvider) {
            setError("Please select a boyfriend first.");
            return;
        }

        const selected = JSON.parse(savedProvider);

        const providerId =
            selected.provider_id ||
            selected.user_id ||
            selected.id;

        setProvider(selected);

        if (!providerId) {
            setError("Provider ID could not be found.");
            return;
        }

        const savedAvailability = localStorage.getItem(
            `bffrProviderAvailability_${providerId}`
        );

        if (!savedAvailability) {
            setAvailability(null);
            setError("This boyfriend has not set his availability yet.");
            return;
        }

        try {
            const data = JSON.parse(savedAvailability);

            setAvailability(data);
            setError("");
        } catch {
            setError("Unable to retrieve provider availability.");
        }
    };

    useEffect(() => {
        getAvailability();

        const handleAvailabilityUpdate = () => {
            getAvailability();
        };

        window.addEventListener(
            "bffrAvailabilityUpdated",
            handleAvailabilityUpdate
        );

        return () => {
            window.removeEventListener(
                "bffrAvailabilityUpdated",
                handleAvailabilityUpdate
            );
        };
    }, []);

    const getRecommendedDates = () => {
        if (!availability) return [];

        const dates = [];
        const today = new Date();

        for (let i = 0; i < 30; i++) {
            const date = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate() + i
            );

            const dayName = date.toLocaleDateString("en-US", {
                weekday: "long"
            });

            if (availability.availableDays.includes(dayName)) {
                dates.push({
                    date: [
                        date.getFullYear(),
                        String(date.getMonth() + 1).padStart(2, "0"),
                        String(date.getDate()).padStart(2, "0")
                    ].join("-"),
                    day: dayName,
                    formatted: date.toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric"
                    })
                });
            }
        }

        return dates;
    };

    const recommendedDates = getRecommendedDates();

    const handleContinue = () => {
        if (!selectedDate) {
            setError("Please select a recommended date.");
            return;
        }

        const selectedSchedule = {
            providerId:
                provider.provider_id ||
                provider.user_id ||
                provider.id,
            providerName:
                provider.full_name ||
                provider.name ||
                "Selected Boyfriend",
            date: selectedDate,
            startTime: availability.startTime,
            endTime: availability.endTime,
            onlineEnabled: availability.onlineEnabled,
            inPersonEnabled: availability.inPersonEnabled
        };

        localStorage.setItem(
            "selectedRecommendedDate",
            JSON.stringify(selectedSchedule)
        );

        navigate("/setdate");
    };

    return (
        <div className="reco-date-container">
            <h1>Recommended Dates</h1>

            <p>
                Choose an available date based on your selected boyfriend's schedule.
            </p>

            {provider && (
                <div className="reco-provider-info">
                    <h2>
                        {provider.full_name || provider.name}
                    </h2>

                    <p>
                        Recommended schedules for your selected boyfriend.
                    </p>
                </div>
            )}

            {error && (
                <p className="reco-error">
                    {error}
                </p>
            )}

            {availability && (
                <>
                    <div className="reco-availability-info">
                        <h3>Available Hours</h3>

                        <p>
                            {availability.startTime} - {availability.endTime}
                        </p>

                        <h3>Accepted Services</h3>

                        <p>
                            {[
                                availability.onlineEnabled && "Online",
                                availability.inPersonEnabled && "In-person"
                            ]
                                .filter(Boolean)
                                .join(", ")}
                        </p>
                    </div>

                    <h2>Available Dates</h2>

                    {recommendedDates.length > 0 ? (
                        <div className="reco-date-list">
                            {recommendedDates.map((item) => (
                                <label
                                    key={item.date}
                                    className={`reco-date-card ${
                                        selectedDate === item.date
                                            ? "selected"
                                            : ""
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="recommendedDate"
                                        value={item.date}
                                        checked={selectedDate === item.date}
                                        onChange={(e) =>
                                            setSelectedDate(e.target.value)
                                        }
                                    />

                                    <div>
                                        <strong>{item.formatted}</strong>
                                        <p>{item.day}</p>
                                    </div>

                                    <span>Available</span>
                                </label>
                            ))}
                        </div>
                    ) : (
                        <p>
                            No available dates found within the next 30 days.
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handleContinue}
                        disabled={!selectedDate}
                    >
                        Continue to Set Date
                    </button>
                </>
            )}

            <button
                type="button"
                onClick={() => navigate("/browse-providers")}
            >
                Back to Browse Providers
            </button>
        </div>
    );
}

export default RecoDate;