const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use((req, res, next) => {
    console.log(`${new Date().toLocaleString()} - ${req.method} ${req.url}`);
    next();
});

const db = new sqlite3.Database('./bffr.db', (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Connected to BFFR database.');
    }
});

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            user_id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password TEXT,
            full_name TEXT,
            email TEXT UNIQUE,
            password_hash TEXT,
            role TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS date_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_id TEXT,
            date TEXT,
            time TEXT,
            activity TEXT,
            location TEXT,
            notes TEXT,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS bffr_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender_username TEXT NOT NULL,
            recipient_username TEXT NOT NULL,
            message TEXT NOT NULL,
            message_type TEXT DEFAULT 'text',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);


    db.run(`
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            related_request_id INTEGER,
            is_read INTEGER DEFAULT 0,
            type TEXT DEFAULT 'general',
            related_username TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

    db.all("PRAGMA table_info(notifications)", (err, columns) => {
        if (err) {
            console.error("Error checking notifications table:", err);
            return;
        }

        const columnNames = columns.map(column => column.name);

        if (!columnNames.includes("type")) {
            db.run("ALTER TABLE notifications ADD COLUMN type TEXT DEFAULT 'general'");
        }

        if (!columnNames.includes("related_username")) {
            db.run("ALTER TABLE notifications ADD COLUMN related_username TEXT");
        }
    });

    db.run(`
    CREATE TABLE IF NOT EXISTS user_profiles (
        user_id TEXT PRIMARY KEY,
        display_name TEXT,
        age INTEGER,
        location TEXT,
        about TEXT,
        interests TEXT,
        availability TEXT DEFAULT 'Available',
        profile_picture TEXT,
        preferences TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
    )
`);

    db.run(`
        UPDATE users
        SET user_id = lower(hex(randomblob(16)))
        WHERE user_id IS NULL OR user_id = ''
    `);

    db.run(`
        UPDATE users
        SET created_at = CURRENT_TIMESTAMP
        WHERE created_at IS NULL
    `);

    console.log('BFFR tables are ready.');
});

db.all(`PRAGMA table_info(date_requests)`, (err, columns) => {
    if (err) {
        console.error('Date requests schema error:', err.message);
        return;
    }

    console.log(
        'DATE REQUEST COLUMNS:',
        columns.map(column => column.name)
    );

    const hasProviderId = columns.some(
        column => column.name === 'provider_id'
    );

    if (!hasProviderId) {
        db.run(
            `ALTER TABLE date_requests ADD COLUMN provider_id TEXT`,
            (alterError) => {
                if (alterError) {
                    console.error('Could not add provider_id:', alterError.message);
                } else {
                    console.log('provider_id column added successfully!');
                }
            }
        );
    } else {
        console.log('provider_id column already exists!');
    }
});

async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derivedKey = await scrypt(password, salt, 64);

    return `${salt}:${derivedKey.toString('hex')}`;
}

async function verifyPassword(password, storedPassword) {
    if (!storedPassword) return false;

    if (storedPassword.includes(':')) {
        const [salt, originalHash] = storedPassword.split(':');

        const derivedKey = await scrypt(password, salt, 64);

        const originalBuffer = Buffer.from(originalHash, 'hex');
        const derivedBuffer = Buffer.from(derivedKey.toString('hex'), 'hex');

        if (originalBuffer.length !== derivedBuffer.length) {
            return false;
        }

        return crypto.timingSafeEqual(originalBuffer, derivedBuffer);
    }
    return password === storedPassword;
}

app.get('/', (req, res) => {
    res.send('BFFR Backend is running!');
});

async function registerUser(req, res, role) {
    try {
        const {
            fullName,
            username,
            email,
            password,
            confirmPassword
        } = req.body;

        if (!fullName || !username || !email || !password) {
            return res.status(400).json({
                message: 'Please complete all required fields.'
            });
        }

        if (confirmPassword && password !== confirmPassword) {
            return res.status(400).json({
                message: 'Passwords do not match.'
            });
        }

        const userId = crypto.randomUUID();
        const hashedPassword = await hashPassword(password);
        const createdAt = new Date().toISOString();

        db.run(
            `INSERT INTO users
            (user_id, username, password, full_name, email, password_hash, role, created_at)
            VALUES (?, ?, NULL, ?, ?, ?, ?, ?)`, [
                userId,
                username.trim(),
                fullName.trim(),
                email.trim(),
                hashedPassword,
                role,
                createdAt
            ],
            function(err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(409).json({
                            message: 'Username or email already exists.'
                        });
                    }

                    console.error('Registration error:', err.message);

                    return res.status(500).json({
                        message: 'Registration failed.'
                    });
                }

                res.status(201).json({
                    message: role === 'client' ?
                        'Client registered successfully!' : 'Service provider registered successfully!',
                    user: {
                        id: userId,
                        fullName,
                        username,
                        email,
                        role
                    }
                });
            }
        );

    } catch (error) {
        console.error('Registration error:', error);

        res.status(500).json({
            message: 'Server error during registration.'
        });
    }
}

app.post('/api/register', (req, res) => {
    registerUser(req, res, 'client');
});

app.post('/api/provider/signup', (req, res) => {
    registerUser(req, res, 'provider');
});

app.post('/api/login', (req, res) => {
    const { usernameOrEmail, password, role } = req.body;

    if (!usernameOrEmail || !password) {
        return res.status(400).json({
            message: 'Please enter your username/email and password.'
        });
    }

    let sql = `
        SELECT *
        FROM users
        WHERE username = ? OR email = ?
    `;

    const params = [usernameOrEmail, usernameOrEmail];

    if (role) {
        sql += ` AND role = ?`;
        params.push(role);
    }

    db.get(sql, params, async(err, user) => {
        if (err) {
            console.error('Login error:', err.message);

            return res.status(500).json({
                message: 'Login failed.'
            });
        }

        if (!user) {
            return res.status(401).json({
                message: 'Account not found.'
            });
        }

        try {
            const storedPassword = user.password_hash || user.password;

            const passwordIsCorrect = await verifyPassword(
                password,
                storedPassword
            );

            if (!passwordIsCorrect) {
                return res.status(401).json({
                    message: 'Incorrect password.'
                });
            }

            res.status(200).json({
                message: 'Login successful!',
                user: {
                    id: user.user_id,
                    fullName: user.full_name,
                    username: user.username,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            console.error('Password verification error:', error);

            res.status(500).json({
                message: 'Login error.'
            });
        }
    });
});

app.get('/api/providers', (req, res) => {
    db.all(`
        SELECT
            u.user_id AS provider_id,
            u.user_id,
            u.full_name,
            u.username,
            u.email,
            u.role,
            p.display_name,
            p.age,
            p.location,
            p.about,
            p.interests,
            p.availability,
            p.profile_picture,
            p.preferences
        FROM users u
        LEFT JOIN user_profiles p
            ON p.user_id = u.user_id
        WHERE u.role = 'provider'
        ORDER BY u.created_at DESC
    `, [], (err, rows) => {
        if (err) {
            console.error('Get providers error:', err.message);

            return res.status(500).json({
                message: 'Could not retrieve providers.'
            });
        }

        res.json(rows);
    });
});

app.get('/api/profile/:userId', (req, res) => {
    const { userId } = req.params;

    db.get(`
        SELECT
            u.user_id,
            u.username,
            u.full_name,
            u.email,
            u.role,
            p.display_name,
            p.age,
            p.location,
            p.about,
            p.interests,
            p.availability,
            p.profile_picture,
            p.preferences
        FROM users u
        LEFT JOIN user_profiles p ON p.user_id = u.user_id
        WHERE u.user_id = ?
    `, [userId], (err, profile) => {
        if (err) {
            console.error('Get profile error:', err.message);
            return res.status(500).json({
                message: 'Could not retrieve profile.'
            });
        }

        if (!profile) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.json(profile);
    });
});

app.get('/api/profile/by-username/:username', (req, res) => {
    const { username } = req.params;

    db.get(`
        SELECT
            u.user_id,
            u.username,
            u.full_name,
            u.email,
            u.role,
            p.display_name,
            p.age,
            p.location,
            p.about,
            p.interests,
            p.availability,
            p.profile_picture,
            p.preferences
        FROM users u
        LEFT JOIN user_profiles p ON p.user_id = u.user_id
        WHERE u.username = ?
    `, [username], (err, profile) => {
        if (err) {
            console.error('Get chat profile error:', err.message);
            return res.status(500).json({
                message: 'Could not retrieve user profile.'
            });
        }

        if (!profile) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        res.json(profile);
    });
});

app.put('/api/profile/:userId', (req, res) => {
    const { userId } = req.params;

    const {
        displayName,
        age,
        location,
        about,
        interests,
        availability,
        profilePicture,
        preferences
    } = req.body;

    db.get(
        `SELECT user_id FROM users WHERE user_id = ?`, [userId],
        (err, user) => {
            if (err) {
                return res.status(500).json({
                    message: 'Could not verify account.'
                });
            }

            if (!user) {
                return res.status(404).json({
                    message: 'Account not found.'
                });
            }

            const savedPreferences = Array.isArray(preferences) ?
                JSON.stringify(preferences) :
                (typeof preferences === 'string' ? preferences : '[]');

            db.run(`
                INSERT INTO user_profiles (
                    user_id,
                    display_name,
                    age,
                    location,
                    about,
                    interests,
                    availability,
                    profile_picture,
                    preferences,
                    updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)

                ON CONFLICT(user_id) DO UPDATE SET
                    display_name = excluded.display_name,
                    age = excluded.age,
                    location = excluded.location,
                    about = excluded.about,
                    interests = excluded.interests,
                    availability = excluded.availability,
                    profile_picture = excluded.profile_picture,
                    preferences = excluded.preferences,
                    updated_at = CURRENT_TIMESTAMP
            `, [
                userId,
                displayName || '',
                age || null,
                location || '',
                about || '',
                interests || '',
                availability || 'Available',
                profilePicture || '',
                savedPreferences
            ], function(saveError) {
                if (saveError) {
                    console.error('Save profile error:', saveError.message);

                    return res.status(500).json({
                        message: 'Could not save profile.'
                    });
                }

                res.json({
                    message: 'Profile saved successfully!'
                });
            });
        }
    );
});

app.post('/api/date-requests', (req, res) => {
    const {
        clientId,
        client_id,
        providerId,
        provider_id,
        date,
        time,
        activity,
        location,
        notes
    } = req.body;

    const finalClientId = clientId || client_id;
    const finalProviderId = providerId || provider_id;

    if (!finalClientId || !finalProviderId || !date || !time || !activity) {
        return res.status(400).json({
            message: 'Client, provider, date, time, and activity are required.'
        });
    }

    db.run(
        `INSERT INTO date_requests
        (client_id, provider_id, date, time, activity, location, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)`, [
            finalClientId,
            finalProviderId,
            date,
            time,
            activity,
            location || '',
            notes || ''
        ],
        function(err) {
            if (err) {
                console.error('Date request error:', err.message);

                return res.status(500).json({
                    message: 'Could not create date request.'
                });
            }

            res.status(201).json({
                message: 'Date request created successfully!',
                request: {
                    id: this.lastID,
                    client_id: finalClientId,
                    provider_id: finalProviderId,
                    date,
                    time,
                    activity,
                    location,
                    notes,
                    status: 'pending'
                }
            });
        }
    );
});



app.get('/api/date-requests', (req, res) => {
    const { client_id, provider_id } = req.query;

    let sql = `SELECT * FROM date_requests WHERE 1=1`;
    const params = [];

    if (client_id) {
        sql += ` AND client_id = ?`;
        params.push(client_id);
    }

    if (provider_id) {
        sql += ` AND provider_id = ?`;
        params.push(provider_id);
    }

    sql += ` ORDER BY created_at DESC`;

    db.all(sql, params, (err, rows) => {
        if (err) {
            console.error('Get date requests error:', err.message);

            return res.status(500).json({
                message: 'Could not retrieve date requests.'
            });
        }

        res.json(rows);
    });
});


app.put('/api/date-requests/:id', (req, res) => {
    const { status } = req.body;
    const { id } = req.params;

    if (!['accepted', 'declined'].includes(status)) {
        return res.status(400).json({
            message: 'Invalid booking status.'
        });
    }

    db.get(
        `SELECT * FROM date_requests WHERE id = ?`, [id],
        (err, booking) => {
            if (err) {
                console.error('Find booking error:', err.message);
                return res.status(500).json({
                    message: 'Could not find booking.'
                });
            }

            if (!booking) {
                return res.status(404).json({
                    message: 'Date request not found.'
                });
            }

            if ((booking.status || '').trim().toLowerCase() !== 'pending') {
                return res.status(400).json({
                    message: 'This booking has already been processed.'
                });
            }

            db.run(
                `UPDATE date_requests SET status = ? WHERE id = ?`, [status, id],
                function(updateError) {
                    if (updateError) {
                        console.error('Update booking error:', updateError.message);
                        return res.status(500).json({
                            message: 'Could not update booking.'
                        });
                    }

                    const title = status === 'accepted' ?
                        'Booking Accepted!' :
                        'Booking Declined';

                    const message = status === 'accepted' ?
                        `Your booking request for ${booking.activity} on ${booking.date} has been accepted by your provider.` :
                        `Your booking request for ${booking.activity} on ${booking.date} has been declined by your provider.`;

                    db.run(
                        `INSERT INTO notifications
                        (user_id, title, message, related_request_id)
                        VALUES (?, ?, ?, ?)`, [
                            booking.client_id,
                            title,
                            message,
                            booking.id
                        ],
                        function(notificationError) {
                            if (notificationError) {
                                console.error(
                                    'Notification error:',
                                    notificationError.message
                                );

                                return res.status(500).json({
                                    message: 'Booking updated, but notification could not be saved.'
                                });
                            }

                            res.json({
                                message: 'Booking updated and client notified!',
                                status
                            });
                        }
                    );
                }
            );
        }
    );
});

app.get('/api/notifications', (req, res) => {
    const { user_id } = req.query;

    if (!user_id) {
        return res.status(400).json({
            message: 'User ID is required.'
        });
    }

    db.all(
        `SELECT * FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC`, [user_id],
        (err, rows) => {
            if (err) {
                console.error('Get notifications error:', err.message);
                return res.status(500).json({
                    message: 'Could not retrieve notifications.'
                });
            }

            res.json(rows);
        }
    );
});

app.get('/api/notifications/unread-counts', (req, res) => {
    const { user_id } = req.query;

    if (!user_id) {
        return res.status(400).json({
            message: 'User ID is required.'
        });
    }

    db.all(
        `SELECT type, COUNT(*) AS count
         FROM notifications
         WHERE user_id = ? AND is_read = 0
         GROUP BY type`, [user_id],
        (err, rows) => {
            if (err) {
                console.error('Unread counts error:', err.message);
                return res.status(500).json({
                    message: 'Could not retrieve unread counts.'
                });
            }

            const counts = {
                total: 0,
                messages: 0,
                bookings: 0
            };

            rows.forEach(row => {
                counts.total += row.count;

                if (row.type === 'message') {
                    counts.messages += row.count;
                }

                if (
                    row.type === 'booking' ||
                    row.type === 'booking_update'
                ) {
                    counts.bookings += row.count;
                }
            });

            res.json(counts);
        }
    );
});

app.put('/api/notifications/:id/read', (req, res) => {
    const { id } = req.params;
    const { user_id } = req.body;

    if (!user_id) {
        return res.status(400).json({
            message: 'User ID is required.'
        });
    }

    db.run(
        `UPDATE notifications
         SET is_read = 1
         WHERE id = ? AND user_id = ?`, [id, user_id],
        function(err) {
            if (err) {
                console.error('Mark notification read error:', err.message);
                return res.status(500).json({
                    message: 'Could not update notification.'
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    message: 'Notification not found.'
                });
            }

            res.json({
                message: 'Notification marked as read.'
            });
        }
    );
});

app.post('/api/messages', (req, res) => {
    const {
        senderUsername,
        recipientUsername,
        message,
        messageType
    } = req.body;

    if (!senderUsername || !recipientUsername || !message) {
        return res.status(400).json({
            message: 'Sender, recipient, and message are required.'
        });
    }

    const type = messageType || 'text';

    if (!['text', 'location'].includes(type)) {
        return res.status(400).json({
            message: 'Invalid message type.'
        });
    }

    db.get(
        `SELECT COUNT(*) AS count
         FROM users
         WHERE username IN (?, ?)`, [senderUsername, recipientUsername],
        (checkError, result) => {
            if (checkError) {
                console.error('Account check error:', checkError.message);

                return res.status(500).json({
                    message: 'Could not verify chat accounts.'
                });
            }

            if (!result || result.count !== 2) {
                return res.status(404).json({
                    message: 'Sender or recipient account not found.'
                });
            }

            db.run(
                `INSERT INTO bffr_messages
                (sender_username, recipient_username, message, message_type)
                VALUES (?, ?, ?, ?)`, [senderUsername, recipientUsername, message, type],
                function(err) {
                    if (err) {
                        console.error('Send message error:', err.message);

                        return res.status(500).json({
                            message: 'Could not send message.'
                        });
                    }

                    db.get(
                        `SELECT * FROM bffr_messages WHERE id = ?`, [this.lastID],
                        (fetchError, row) => {
                            if (fetchError) {
                                return res.status(500).json({
                                    message: 'Message saved but could not be retrieved.'
                                });
                            }

                            res.status(201).json({
                                message: 'Message sent successfully!',
                                data: row
                            });
                        }
                    );
                }
            );
        }
    );
});

app.get('/api/messages', (req, res) => {
    const { username, with: partnerUsername } = req.query;

    if (!username || !partnerUsername) {
        return res.status(400).json({
            message: 'Both usernames are required.'
        });
    }

    db.all(
        `SELECT *
         FROM bffr_messages
         WHERE
            (sender_username = ? AND recipient_username = ?)
            OR
            (sender_username = ? AND recipient_username = ?)
         ORDER BY created_at ASC, id ASC`, [
            username,
            partnerUsername,
            partnerUsername,
            username
        ],
        (err, rows) => {
            if (err) {
                console.error('Get messages error:', err.message);

                return res.status(500).json({
                    message: 'Could not retrieve messages.'
                });
            }

            res.json(rows);
        }
    );
});

app.get('/api/provider/:username/clients', (req, res) => {
    const { username } = req.params;

    db.all(
        `SELECT DISTINCT
            users.username,
            users.full_name
         FROM bffr_messages
         JOIN users
            ON users.username = bffr_messages.sender_username
         WHERE
            bffr_messages.recipient_username = ?
            AND users.role = 'client'
         ORDER BY users.username ASC`, [username],
        (err, rows) => {
            if (err) {
                console.error('Get provider clients error:', err.message);

                return res.status(500).json({
                    message: 'Could not retrieve client conversations.'
                });
            }

            res.json(rows);
        }
    );
});

app.delete('/api/messages/:id', (req, res) => {
    const { id } = req.params;

    db.run(
        `DELETE FROM bffr_messages WHERE id = ?`, [id],
        function(err) {
            if (err) {
                console.error('Delete message error:', err.message);

                return res.status(500).json({
                    message: 'Could not delete message.'
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    message: 'Message not found.'
                });
            }

            res.json({
                message: 'Message deleted successfully.'
            });
        }
    );
});

app.listen(PORT, () => {
    console.log(`BFFR backend running at http://localhost:${PORT}`);
});