import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function BrowseProvider() {
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProviders = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/providers');

        if (!response.ok) {
          throw new Error('Failed to fetch providers.');
        }

        const data = await response.json();

        setProviders(Array.isArray(data) ? data : data.providers || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, []);

  const filteredProviders = providers.filter((provider) => {
    const name = provider.full_name || provider.name || '';
    const location = provider.location || '';
    const bio = provider.bio || provider.description || '';

    return `${name} ${location} ${bio}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const handleSetDate = (provider) => {
    localStorage.setItem('selectedProvider', JSON.stringify(provider));
    navigate('/setdate');
  };

  return (
    <div className="browse-provider-container">
      <div className="browse-provider-header">
        <h1>Find Your Boyfriend</h1>
        <p>Discover someone to spend your special day with.</p>
      </div>

      <div className="provider-search">
        <input
          type="text"
          placeholder="Search by name, location, or bio..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && (
        <p className="provider-message">
          Loading providers...
        </p>
      )}

      {error && (
        <p className="provider-error">
          {error}
        </p>
      )}

      {!loading && !error && providers.length === 0 && (
        <p className="provider-message">
          No providers are registered yet.
        </p>
      )}

      {!loading && !error && providers.length > 0 && filteredProviders.length === 0 && (
        <p className="provider-message">
          No providers matched your search.
        </p>
      )}

      {!loading && !error && filteredProviders.length > 0 && (
        <div className="provider-grid">
          {filteredProviders.map((provider, index) => {
            const name = provider.full_name || provider.name || 'Unnamed Provider';

            const image =
              provider.profile_picture ||
              provider.profile_photo ||
              provider.photo ||
              provider.image ||
              '';

            const bio = provider.bio || provider.description || 'No bio available.';

            const location = provider.location || 'Location not specified';

            const tags = provider.preferenceTags || provider.preferences || provider.tags || [];

            return (
              <div
                className="provider-card"
                key={provider.provider_id || provider.user_id || provider.id || index}
              >
                <div className="provider-image-container">
                  {image ? (
                    <img
                      src={image}
                      alt={name}
                      className="provider-image"
                    />
                  ) : (
                    <div className="provider-image-placeholder">
                      No Photo
                    </div>
                  )}
                </div>

                <div className="provider-card-content">
                  <h2>{name}</h2>

                  {provider.age && (
                    <p className="provider-age">
                      {provider.age} years old
                    </p>
                  )}

                  <p className="provider-location">
                    <span>Location:</span> {location}
                  </p>

                  <p className="provider-bio">
                    {bio}
                  </p>

                  {Array.isArray(tags) && tags.length > 0 && (
                    <div className="provider-tags">
                      {tags.map((tag, tagIndex) => (
                        <span
                          className="provider-tag"
                          key={tagIndex}
                        >
                          {typeof tag === 'string' ? tag : tag.name || tag.tag_name}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    className="set-date-button"
                    onClick={() => handleSetDate(provider)}
                  >
                    Set a Date
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BrowseProvider;