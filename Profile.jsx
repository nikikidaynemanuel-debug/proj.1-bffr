import React, { useState } from 'react';

function Profile() {
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    const savedProfile = JSON.parse(
        localStorage.getItem('clientProfile') || '{}'
    );
    const savedPreferences = JSON.parse(
        localStorage.getItem('clientPreferences') || '[]'
    );

    const [profile, setProfile] = useState({
        fullName: savedProfile.fullName || savedUser.fullName || '',
        username: savedProfile.username || savedUser.username || '',
        email: savedProfile.email || savedUser.email || '',
        about: savedProfile.about || '',
        profilePicture: savedProfile.profilePicture || ''
    });

    const [preferences] = useState(savedPreferences);
    const [isEditing, setIsEditing] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePictureChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert('Please choose an image smaller than 2MB.');
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setProfile((prev) => ({
                ...prev,
                profilePicture: reader.result
            }));
        };

        reader.readAsDataURL(file);
    };

    const handleSave = () => {
        localStorage.setItem('clientProfile', JSON.stringify(profile));
        const updatedUser = {
            ...savedUser,
            fullName: profile.fullName,
            username: profile.username,
            email: profile.email
        };

        localStorage.setItem('user', JSON.stringify(updatedUser));

        setIsEditing(false);
        alert('Profile updated successfully!');
    };

    const handleCancel = () => {
        const saved = JSON.parse(
            localStorage.getItem('clientProfile') || '{}'
        );

        setProfile({
            fullName: saved.fullName || savedUser.fullName || '',
            username: saved.username || savedUser.username || '',
            email: saved.email || savedUser.email || '',
            about: saved.about || '',
            profilePicture: saved.profilePicture || ''
        });

        setIsEditing(false);
    };

    return (
        <div className="client-profile-container">
            <div className="profile-banner">
                <h2>My Profile</h2>
                <p>Manage your personal information and preferences.</p>
            </div>

            <div className="profile-card">
                <div className="profile-picture-section">
                    <div className="profile-picture">
                        {profile.profilePicture ? (
                            <img
                                src={profile.profilePicture}
                                alt="Client Profile"
                            />
                        ) : (
                            <div className="profile-placeholder">
                                {profile.fullName
                                    ? profile.fullName.charAt(0).toUpperCase()
                                    : 'C'}
                            </div>
                        )}
                    </div>

                    {isEditing && (
                        <label className="upload-picture-btn">
                            Change Photo
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePictureChange}
                                hidden
                            />
                        </label>
                    )}
                </div>
                <div className="profile-information">
                    <h3>Personal Information</h3>

                    <div className="profile-field">
                        <label>Full Name</label>
                        {isEditing ? (
                            <input
                                type="text"
                                name="fullName"
                                value={profile.fullName}
                                onChange={handleChange}
                            />
                        ) : (
                            <p>{profile.fullName || 'Not provided'}</p>
                        )}
                    </div>

                    <div className="profile-field">
                        <label>Username</label>
                        {isEditing ? (
                            <input
                                type="text"
                                name="username"
                                value={profile.username}
                                onChange={handleChange}
                            />
                        ) : (
                            <p>{profile.username || 'Not provided'}</p>
                        )}
                    </div>

                    <div className="profile-field">
                        <label>Email Address</label>
                        {isEditing ? (
                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleChange}
                            />
                        ) : (
                            <p>{profile.email || 'Not provided'}</p>
                        )}
                    </div>

                    <div className="profile-field">
                        <label>About Me</label>
                        {isEditing ? (
                            <textarea
                                name="about"
                                value={profile.about}
                                onChange={handleChange}
                                placeholder="Tell us something about yourself..."
                                rows="4"
                            />
                        ) : (
                            <p className="profile-about">
                                {profile.about || 'No introduction yet.'}
                            </p>
                        )}
                    </div>
                </div>
                <div className="profile-preferences">
                    <h3>My Preferences</h3>

                    {preferences.length > 0 ? (
                        <div className="profile-tag-list">
                            {preferences.map((tag) => (
                                <span className="profile-tag" key={tag}>
                                    {tag}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="no-preferences">
                            No preference tags selected yet.
                        </p>
                    )}
                </div>
                <div className="profile-actions">
                    {isEditing ? (
                        <>
                            <button
                                className="profile-save-btn"
                                onClick={handleSave}
                            >
                                Save Changes
                            </button>

                            <button
                                className="profile-cancel-btn"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <button
                            className="profile-edit-btn"
                            onClick={() => setIsEditing(true)}
                        >
                            Edit Profile
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Profile;
