import express from 'express';
import multer from 'multer';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const router = express.Router();
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const uploadDirectory = path.resolve('public/admin/uploads/exercises');
const customExercisesFile = path.resolve('server/data/custom-exercises.json');
fs.mkdirSync(uploadDirectory, { recursive: true });
if (!fs.existsSync(customExercisesFile)) fs.writeFileSync(customExercisesFile, '[]', 'utf8');

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const allowedVideoTypes = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

const storage = multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase() || '.bin';
        callback(null, `${crypto.randomUUID()}${extension}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (allowedImageTypes.has(file.mimetype) || allowedVideoTypes.has(file.mimetype)) callback(null, true);
        else callback(new Error('Formato de archivo no permitido'));
    }
});

function readCustomExercises() {
    return JSON.parse(fs.readFileSync(customExercisesFile, 'utf8'));
}

function writeCustomExercises(exercises) {
    fs.writeFileSync(customExercisesFile, JSON.stringify(exercises, null, 2), 'utf8');
}

router.get('/exercises/custom', (req, res) => {
    res.json(readCustomExercises());
});

router.post('/exercises/custom', upload.single('media'), (req, res) => {
    const name = String(req.body.name || '').trim();
    const description = String(req.body.description || '').trim();
    let muscles = [];
    const rawMuscles = req.body.muscles;
    try {
        if (Array.isArray(rawMuscles)) muscles = rawMuscles;
        else if (typeof rawMuscles === 'string' && rawMuscles.trim()) {
            muscles = rawMuscles.trim().startsWith('[')
                ? JSON.parse(rawMuscles)
                : rawMuscles.split(',').map(muscle => muscle.trim()).filter(Boolean);
        }
    } catch {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'Lista de músculos inválida' });
    }
    if (!name) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'El nombre es obligatorio' });
    }

    const complete = (mediaUrl) => {
        const exercise = {
            id: `custom-${crypto.randomUUID()}`,
            name,
            description,
            primaryMuscles: muscles,
            secondaryMuscles: [],
            images: mediaUrl ? [mediaUrl] : [],
            source: 'custom',
            createdAt: new Date().toISOString()
        };
        const exercises = readCustomExercises();
        exercises.push(exercise);
        writeCustomExercises(exercises);
        res.status(201).json(exercise);
    };

    if (!req.file) {
        complete(null);
        return;
    }

    if (allowedVideoTypes.has(req.file.mimetype)) {
        const gifName = `${path.parse(req.file.filename).name}.gif`;
        const gifPath = path.join(uploadDirectory, gifName);
        ffmpeg(req.file.path)
            .outputOptions(['-vf fps=10,scale=480:-1:flags=lanczos', '-loop 0'])
            .save(gifPath)
            .on('end', () => {
                fs.unlinkSync(req.file.path);
                complete(`/admin/uploads/exercises/${gifName}`);
            })
            .on('error', (error) => {
                fs.rmSync(req.file.path, { force: true });
                res.status(500).json({ error: 'No se pudo convertir el video a GIF', detail: error.message });
            });
    } else {
        complete(`/admin/uploads/exercises/${req.file.filename}`);
    }
});

router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError || error.message === 'Formato de archivo no permitido') {
        return res.status(400).json({ error: error.message });
    }
    next(error);
});

export default router;