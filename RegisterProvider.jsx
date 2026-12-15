import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const RegisterProvider = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const res = await axios.post(
                'http://localhost:5000/api/provider/signup',
                {
                    fullName: username,
                    username: username,
                    password,
                    email
                }
            );

            alert(res.data.message);

            navigate('/login-provider');

        } catch (err) {
            console.error('Provider signup error:', err.response?.data || err);

            alert(
                'Signup failed! ' +
                (err.response?.data?.message || err.message)
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-provider">
            <div className="register-container">
                <h2>Registration</h2>
                <p>Create your account.</p>

                <form onSubmit={handleSignup}>
                    <label>Display Name</label>
                    <input
                        type="text"
                        placeholder="Enter display name"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        minLength={8}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <Link to="/login-provider">
                    Already have an account? Log in
                </Link>
            </div>
        </div>
    );
};

export default RegisterProvider;
