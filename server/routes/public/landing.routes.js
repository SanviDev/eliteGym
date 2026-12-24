import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import path from 'path';

const router = express.Router();

router.use(cors());
router.use(bodyParser.json());
const __dirname = path.resolve();
router.use(express.static(path.join(__dirname, '/public/landing')));

router.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/landing/index.html');
});

export default router;