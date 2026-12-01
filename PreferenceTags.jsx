
import React, { useState } from 'react';

function PreferenceTags() {
    const [selectedTags, setSelectedTags] = useState([]);

    const tagCategories = {
        Personality: [
            'Funny',
            'Sweet',
            'Caring',
            'Gentle',
            'Shy',
            'Confident',
            'Romantic',
            'Talkative',
            'Good Listener',
            'Chill'
        ],

        Interests: [
            'Gaming',
            'Movies',
            'Music',
            'Cafe Dates',
            'Mall Dates',
            'Traveling',
            'Photography',
            'Food Trips',
            'Walking',
            'Sports'
        ],

        Companion: [
            'Conversation',
            'Comfort',
            'Virtual Date',
            'Study Buddy',
            'Shopping Companion',
            'Event Companion',
            'Adventure Buddy'
        ],

        Appearance: [
            'Tall',
            'Clean-cut',
            'Stylish',
            'Casual',
            'Sporty'
        ]
    };

    const toggleTag = (tag) => {
        setSelectedTags((prevTags) =>
            prevTags.includes(tag)
                ? prevTags.filter((item) => item !== tag)
                : [...prevTags, tag]
        );
    };

    const clearTags = () => {
        setSelectedTags([]);
    };

    const handleSave = () => {
        localStorage.setItem(
            'clientPreferences',
            JSON.stringify(selectedTags)
        );

        alert('Your preferences have been saved!');
    };

    return (
        <div className="preference-container">
            <div className="preference-header">
                <h2>Find Your Perfect Match</h2>
                <p>Select the tags that match your preferences.</p>
            </div>

            {Object.entries(tagCategories).map(([category, tags]) => (
                <div className="tag-category" key={category}>
                    <h3>{category}</h3>

                    <div className="tag-list">
                        {tags.map((tag) => (
                            <button
                                type="button"
                                key={tag}
                                className={`preference-tag ${
                                    selectedTags.includes(tag)
                                        ? 'selected'
                                        : ''
                                }`}
                                onClick={() => toggleTag(tag)}
                            >
                                {selectedTags.includes(tag) && '✓ '}
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>
            ))}

            <div className="preference-footer">
                <p>
                    {selectedTags.length} tag(s) selected
                </p>

                <div className="preference-actions">
                    <button
                        type="button"
                        className="clear-tags-btn"
                        onClick={clearTags}
                    >
                        Clear All
                    </button>

                    <button
                        type="button"
                        className="save-tags-btn"
                        onClick={handleSave}
                    >
                        Save Preferences
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PreferenceTags;
