import React, { useState, useEffect } from "react";

function ProfileProvider() {
    const [displayName, setDisplayName] = useState("");
    const [about, setAbout] = useState("");
    const [interests, setInterests] = useState("");
    const [age, setAge] = useState("");
    const [location, setLocation] = useState("");
    const [profileImage, setProfileImage] = useState("");
    const [availability, setAvailability] = useState("Available");

    const [isEditing, setIsEditing] = useState(false);
  
    const getCurrentUser = () => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    };

    useEffect(() => {
        const loadProfile = async () => {
            const savedProfile = JSON.parse(
                localStorage.getItem("profileProvider") || "{}"
            );

            setDisplayName(savedProfile.displayName || "");
            setAbout(savedProfile.about || "");
            setInterests(savedProfile.interests || "");
            setAge(savedProfile.age || "");
            setLocation(savedProfile.location || "");
            setProfileImage(savedProfile.profileImage || "");
            setAvailability(savedProfile.availability || "Available");

            const user = getCurrentUser();

            if (!user || !user.id) {
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:5000/api/profile/${user.id}`
                );

                if (!response.ok) {
                    throw new Error("Could not load profile.");
                }

                const profile = await response.json();

                const loadedProfile = {
                    displayName: profile.display_name || profile.full_name || "",
                    about: profile.about || "",
                    interests: profile.interests || "",
                    age: profile.age || "",
                    location: profile.location || "",
                    profileImage: profile.profile_picture || "",
                    availability: profile.availability || "Available"
                };

                setDisplayName(loadedProfile.displayName);
                setAbout(loadedProfile.about);
                setInterests(loadedProfile.interests);
                setAge(loadedProfile.age);
                setLocation(loadedProfile.location);
                setProfileImage(loadedProfile.profileImage);
                setAvailability(loadedProfile.availability);

                localStorage.setItem(
                    "profileProvider",
                    JSON.stringify(loadedProfile)
                );

            } catch (error) {
                console.error("Load provider profile error:", error);
            }
        };

        loadProfile();
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            const reader = new FileReader();

            reader.onloadend = () => {
                setProfileImage(reader.result);
            };

            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();

        const user = getCurrentUser();

        if (!user || !user.id) {
            alert("Please log in again. User account not found.");
            return;
        }

        const profileData = {
            displayName,
            about,
            interests,
            age,
            location,
            profileImage,
            availability
        };

        try {
            const response = await fetch(
                `http://localhost:5000/api/profile/${user.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        displayName,
                        age,
                        location,
                        about,
                        interests,
                        availability,
                        profilePicture: profileImage,
                        preferences: []
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Could not save profile.");
            }

            localStorage.setItem(
                "profileProvider",
                JSON.stringify(profileData)
            );

            setIsEditing(false);
            alert("Profile saved successfully!");

        } catch (error) {
            console.error("Save provider profile error:", error);
            alert(error.message || "Could not save profile. Please try again.");
        }
    };

    const handleAvailability = async () => {
        const newStatus = availability === "Available"
            ? "Unavailable"
            : "Available";

        const user = getCurrentUser();

        if (!user || !user.id) {
            alert("Please log in again.");
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/profile/${user.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        displayName,
                        age,
                        location,
                        about,
                        interests,
                        availability: newStatus,
                        profilePicture: profileImage,
                        preferences: []
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Could not update availability.");
            }

            setAvailability(newStatus);

            const updatedProfile = {
                displayName,
                about,
                interests,
                age,
                location,
                profileImage,
                availability: newStatus
            };

            localStorage.setItem(
                "profileProvider",
                JSON.stringify(updatedProfile)
            );

        } catch (error) {
            console.error("Availability update error:", error);
            alert(error.message || "Could not update availability.");
        }
    };

    return (
        <div className="profile-provider">

            <h2 className="profile-title">My Profile</h2>

            {isEditing ? (

                <form onSubmit={handleSave}>

                    <label>Profile Picture</label>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                    />

                    <label>Display Name</label>
                    <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        required
                    />

                    <label>Age</label>
                    <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        min="18"
                        required
                    />

                    <label>Location</label>
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Kalibo, Aklan"
                    />

                    <label>About Me</label>
                    <textarea
                        value={about}
                        onChange={(e) => setAbout(e.target.value)}
                    />

                    <label>Interests</label>
                    <input
                        type="text"
                        value={interests}
                        onChange={(e) => setInterests(e.target.value)}
                    />

                    <button type="submit">Save Profile</button>

                </form>

            ) : (

                <div className="profile-info">

                    <div className="profile-avatar">

                        {profileImage ? (
                            <img src={profileImage} alt="Profile" />
                        ) : (
                            displayName.charAt(0).toUpperCase() || "?"
                        )}

                    </div>

                    <div className="profile-details">

                        <h2>{displayName || "Your Name"}</h2>

                        <p>
                            {about || "Tell others a little about yourself!"}
                        </p>

                        <p>Age: {age || "Not specified"}</p>

                        <p>Location: {location || "Not specified"}</p>

                        <h3>My Interests</h3>

                        <p>{interests || "Add your interests here."}</p>

                        <div className="profile-availability">

                            <h3>Booking Availability</h3>

                            <p>{availability}</p>

                            <button onClick={handleAvailability}>
                                Change Availability
                            </button>

                        </div>

                        <button onClick={() => setIsEditing(true)}>
                            Edit Profile
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default ProfileProvider;