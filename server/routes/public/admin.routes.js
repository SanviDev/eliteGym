import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import path from 'path';

const router = express.Router();

router.use(cors());
router.use(bodyParser.json());
const __dirname = path.resolve();
router.use(express.static(path.join(__dirname, '/public/admin')));


router.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, '/public/admin/index.html'));
});

export default router;