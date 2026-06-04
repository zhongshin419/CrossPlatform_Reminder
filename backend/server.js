const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');

// 💡 修正後：使用與前端一致的有效 Client ID
const GOOGLE_CLIENT_ID = "1008627192634-9nmr9dfu7da9m88kh287f3kl689g281k.apps.googleusercontent.com";
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

const app = express();
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'crossplatform_reminder',
    port: 3307
});

db.connect((err) => {
    if (err) {
        console.error('❌ 資料庫連線失敗：', err.message);
        return;
    }
    console.log('🟢 成功連線上 XAMPP MySQL 資料庫 (Port 3307)！');
});

// 1. 一般註冊
app.post('/api/register', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) return res.status(400).json({ message: '此 Email 已被註冊' });
        db.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, password], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: '註冊成功！' });
        });
    });
});

// 2. 一般登入
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ message: '帳密錯誤' });
        res.json({ message: '登入成功', user: { id: results[0].id, email: results[0].email } });
    });
});

// 3. Google 登入
app.post('/api/google-login', async (req, res) => {
    const { token } = req.body;
    try {
        const ticket = await client.verifyIdToken({ idToken: token, audience: GOOGLE_CLIENT_ID });
        const payload = ticket.getPayload();
        const googleId = payload['sub'];
        const googleEmail = payload['email'];

        db.query('SELECT * FROM users WHERE google_id = ? OR email = ?', [googleId, googleEmail], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length > 0) {
                const user = results[0];
                db.query('UPDATE users SET google_id = ?, google_token = ? WHERE id = ?', [googleId, token, user.id], () => {
                    return res.json({ message: 'Google 登入成功', user: { id: user.id, email: user.email } });
                });
            } else {
                db.query('INSERT INTO users (email, google_id, google_token) VALUES (?, ?, ?)', [googleEmail, googleId, token], (err, result) => {
                    return res.json({ message: 'Google 帳號已連動', user: { id: result.insertId, email: googleEmail } });
                });
            }
        });
    } catch (error) { res.status(400).json({ message: 'Google 驗證失敗' }); }
});

// 4. 獲取行程
app.get('/api/schedules', (req, res) => {
    db.query('SELECT id, title, DATE_FORMAT(time, "%Y-%m-%d %H:%i") as time FROM schedules WHERE user_id = ? ORDER BY time ASC', [req.query.userId], (err, results) => {
        res.json(results);
    });
});

// 5. 新增行程
app.post('/api/schedules', (req, res) => {
    const { userId, title, time } = req.body;
    db.query('INSERT INTO schedules (user_id, title, time) VALUES (?, ?, ?)', [userId, title, time], () => {
        res.json({ message: '成功寫入！' });
    });
});

// 6. 模擬匯入 Google 日曆
app.post('/api/integrations/import-google', async (req, res) => {
    const { userId } = req.body;
    db.query('SELECT google_token FROM users WHERE id = ?', [userId], async (err, results) => {
        if (err || results.length === 0 || !results[0].google_token) return res.status(400).json({ message: '授權失效' });
        try {
            await client.verifyIdToken({ idToken: results[0].google_token, audience: GOOGLE_CLIENT_ID });
            const mockSchedules = [
                { title: `📅 [Google 同步] 專題開會`, time: "2026-06-04 14:00:00" },
                { title: `📝 [Google 同步] 最終審查`, time: "2026-06-18 09:00:00" }
            ];
            mockSchedules.forEach(s => db.query('INSERT INTO schedules (user_id, title, time) VALUES (?, ?, ?)', [userId, s.title, s.time]));
            res.json({ message: '同步完成！' });
        } catch (e) { res.status(500).json({ message: '憑證過期' }); }
    });
});

app.listen(3000, () => console.log('🚀 Server running on port 3000'));