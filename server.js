const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("../frontend"));

// الاتصال بقاعدة البيانات
mongoose.connect('mongodb://127.0.0.1:27017/lifeDropDB')
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch(err => console.error("❌ MongoDB error:", err));

// --- الموديلات ---
const userSchema = new mongoose.Schema({
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, default: 'user' }
});
const User = mongoose.model('User', userSchema);

const donorSchema = new mongoose.Schema({
    name: String,
    type: String,
    hospital: String,
    phone: String,
    date: { type: Date, default: Date.now }
});
const Donor = mongoose.model('Donor', donorSchema);

// موديل الفيدباك (تأكدي أن المسمى feedbackText)
const feedbackSchema = new mongoose.Schema({
    feedbackText: String,
    date: { type: Date, default: Date.now }
});
const Feedback = mongoose.model('Feedback', feedbackSchema);

// --- الروابط (Routes) ---

// Login
app.post('/api/login', async (req, res) => {
    const user = await User.findOne({ email: req.body.email });
    if (user && await bcrypt.compare(req.body.password, user.password)) {
        res.json({ message: "Login successful", email: user.email, role: user.role });
    } else {
        res.status(401).json({ message: "Invalid email or password" });
    }
});

// Signup
app.post('/api/signup', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const newUser = new User({
            email: req.body.email,
            password: hashedPassword,
            role: req.body.email.includes('admin') || req.body.email.includes('hospital') ? 'admin' : 'user'
        });
        await newUser.save();
        res.status(201).json({ message: "User created!" });
    } catch (error) {
        res.status(400).json({ message: "Email already exists" });
    }
});

// Donors
app.get('/api/donors', async (req, res) => {
    const donors = await Donor.find().sort({ date: -1 });
    res.json(donors);
});

app.post('/api/donors/register', async (req, res) => {
    const newDonor = new Donor(req.body);
    await newDonor.save();
    res.status(201).json(newDonor);
});

// الفيدباك (هنا الحل النهائي)
app.post('/api/feedback', async (req, res) => {
    try {
        const newFeedback = new Feedback({
            feedbackText: req.body.feedbackText
        });
        await newFeedback.save();
        res.status(201).json({ message: "Saved" });
    } catch (error) {
        res.status(500).json({ error: "Failed" });
    }
});
// لازم تضيفي هذا السطر أولاً عشان السيرفر يفهم شو يعني PORT
const PORT = process.env.PORT || 3000; 

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});