"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const app = (0, express_1.default)();
const PORT = 3000;
const uploadsDir = path_1.default.join(__dirname, 'uploads');
if (!fs_1.default.existsSync(uploadsDir)) {
    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
}
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e9);
        const ext = path_1.default.extname(file.originalname) || '.jpg';
        cb(null, uniqueSuffix + ext);
    },
});
const upload = (0, multer_1.default)({
    storage,
    fileFilter: (_req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) {
            cb(null, true);
        }
        else {
            cb(new Error('Only image files (jpg, jpeg, png, gif, webp) are allowed'));
        }
    },
    limits: { fileSize: 10 * 1024 * 1024 },
});
app.use(express_1.default.static(path_1.default.join(__dirname, 'public')));
app.use('/uploads', express_1.default.static(uploadsDir));
app.post('/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
    }
    res.json({
        filename: req.file.filename,
        path: '/uploads/' + req.file.filename,
        size: req.file.size,
    });
});
app.delete('/delete/:filename', (req, res) => {
    const filePath = path_1.default.join(uploadsDir, req.params.filename);
    if (fs_1.default.existsSync(filePath)) {
        fs_1.default.unlinkSync(filePath);
        res.json({ ok: true });
    }
    else {
        res.status(404).json({ error: 'File not found' });
    }
});
app.get('/images', (_req, res) => {
    const files = fs_1.default.readdirSync(uploadsDir)
        .filter(f => /\.(jpg|jpeg|png|gif|webp)$/i.test(f))
        .map(f => ({ filename: f, path: '/uploads/' + f }));
    res.json(files);
});
app.listen(PORT, () => {
    console.log(`Poker table server running at http://localhost:${PORT}`);
});
