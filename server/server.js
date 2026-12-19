// Server API cho dự án: đăng ký / đăng nhập bằng JWT + dữ liệu từ db.json
// Chạy: npm run server  (cổng 3001)
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'db.json');

const PORT = process.env.PORT ?? 3001;
// Khi nộp/deploy nên đặt JWT_SECRET riêng trong biến môi trường
const JWT_SECRET = process.env.JWT_SECRET ?? 'ban-tranh-dev-secret-change-me';
const JWT_EXPIRES_IN = '2h';

/* ---------- Đọc / ghi db.json ---------- */
function readDb() {
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    db.paintings ??= [];
    db.orders ??= [];
    db.users ??= [];
    return db;
}

function writeDb(db) {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function nextId(items) {
    return Math.max(0, ...items.map((item) => Number(item.id) || 0)) + 1;
}

/* ---------- JWT ---------- */
function signToken(user) {
    // "sub" của JWT bắt buộc là chuỗi
    return jwt.sign({ sub: String(user.id), email: user.email, name: user.name }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });
}

function publicUser(user) {
    return { id: user.id, name: user.name, email: user.email };
}

// Middleware: bắt buộc có header "Authorization: Bearer <token>" hợp lệ
function requireAuth(req, res, next) {
    const header = req.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Bạn cần đăng nhập để thực hiện thao tác này.' });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.userId = Number(payload.sub);
        next();
    } catch (err) {
        const message =
            err.name === 'TokenExpiredError'
                ? 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
                : 'Token không hợp lệ.';
        return res.status(401).json({ message });
    }
}

const app = express();
app.use(cors());
app.use(express.json());

/* ---------- Log mỗi request ra terminal (giống json-server) ---------- */
const COLORS = { reset: '\x1b[0m', green: '\x1b[32m', yellow: '\x1b[33m', red: '\x1b[31m', cyan: '\x1b[36m', gray: '\x1b[90m' };

app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const status = res.statusCode;
        const color = status >= 500 ? COLORS.red : status >= 400 ? COLORS.yellow : COLORS.green;
        const time = new Date().toLocaleTimeString('vi-VN');
        console.log(
            `${COLORS.gray}${time}${COLORS.reset} ${COLORS.cyan}${req.method.padEnd(6)}${COLORS.reset} ${req.originalUrl} ${color}${status}${COLORS.reset} ${COLORS.gray}${Date.now() - start}ms${COLORS.reset}`
        );
    });
    next();
});

/* ---------- Auth ---------- */
app.post('/register', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ họ tên, email và mật khẩu.' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ message: 'Email không hợp lệ.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const db = readDb();
    if (db.users.some((u) => u.email === email)) {
        return res.status(409).json({ message: 'Email này đã được đăng ký.' });
    }

    const user = {
        id: nextId(db.users),
        name,
        email,
        password: bcrypt.hashSync(password, 10), // không lưu mật khẩu thô
    };
    db.users.push(user);
    writeDb(db);

    res.status(201).json({ accessToken: signToken(user), user: publicUser(user) });
});

app.post('/login', (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    const db = readDb();
    const user = db.users.find((u) => u.email === email);

    if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }

    res.json({ accessToken: signToken(user), user: publicUser(user) });
});

// Lấy thông tin người dùng hiện tại từ token
app.get('/me', requireAuth, (req, res) => {
    const user = readDb().users.find((u) => u.id === req.userId);
    if (!user) return res.status(401).json({ message: 'Tài khoản không tồn tại.' });
    res.json(publicUser(user));
});

/* ---------- Tranh (công khai) ---------- */
app.get('/paintings', (req, res) => {
    let list = readDb().paintings;
    // Hỗ trợ lọc đơn giản: /paintings?category=phong-canh
    for (const [key, value] of Object.entries(req.query)) {
        list = list.filter((item) => String(item[key]) === String(value));
    }
    res.json(list);
});

app.get('/paintings/:id', (req, res) => {
    const painting = readDb().paintings.find((p) => String(p.id) === req.params.id);
    if (!painting) return res.status(404).json({ message: 'Không tìm thấy tranh.' });
    res.json(painting);
});

/* ---------- Đơn hàng (cần đăng nhập) ---------- */
// Chỉ trả về đơn của chính người đang đăng nhập
app.get('/orders', requireAuth, (req, res) => {
    const orders = readDb().orders.filter((o) => o.userId === req.userId);
    res.json(orders);
});

app.post('/orders', requireAuth, (req, res) => {
    const { customerName, phone, address, items, totalAmount, createdAt } = req.body ?? {};

    if (!customerName || !phone || !address || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Thông tin đơn hàng không hợp lệ.' });
    }

    const db = readDb();
    const order = {
        id: nextId(db.orders),
        userId: req.userId, // lấy từ token, không tin dữ liệu client gửi lên
        customerName,
        phone,
        address,
        items,
        totalAmount,
        createdAt: createdAt ?? new Date().toISOString(),
    };
    db.orders.push(order);
    writeDb(db);

    res.status(201).json(order);
});

app.listen(PORT, () => {
    const base = `http://localhost:${PORT}`;
    console.log(`\nAPI chạy tại ${base}\n`);
    console.log('Endpoints:');
    console.log(`  GET    ${base}/paintings`);
    console.log(`  GET    ${base}/paintings/:id`);
    console.log(`  POST   ${base}/register`);
    console.log(`  POST   ${base}/login`);
    console.log(`  GET    ${base}/me        (cần token)`);
    console.log(`  GET    ${base}/orders    (cần token)`);
    console.log(`  POST   ${base}/orders    (cần token)`);
    console.log('\nCác request sẽ hiện bên dưới:\n');
});
