import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const LoginProvider = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    usernameOrEmail: username,
                    password,
                    role: 'provider'
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Invalid username or password.');
            }

            if (!data.user || !data.user.username) {
                throw new Error('User information is missing from the server response.');
            }

            localStorage.setItem('username', data.user.username);

            localStorage.setItem('user', JSON.stringify({
                id: data.user.id,
                user_id: data.user.id,
                username: data.user.username,
                fullName: data.user.fullName,
                email: data.user.email,
                role: data.user.role
            }));

            navigate('/home-provider');

        } catch (err) {
            console.error('Login error:', err);
            setError(err.message || 'Cannot connect to the server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ngilo-user">
            <div className="user-login">
                <h2>Log In</h2>

                <form onSubmit={handleLogin}>
                    <label>Username or Email</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button className="user-btn" type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>
                </form>

                {error && (
                    <p style={{ color: 'red' }}>{error}</p>
                )}

                <Link to="/register-provider">Create an account</Link>
            </div>
        </div>
    );
};

export default LoginProvider;