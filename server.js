import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import landingRoutes from './server/routes/public/landing.routes.js';
import adminRoutes from './server/routes/public/admin.routes.js';
import adminApiRoutes from './server/routes/api/admin.api.routes.js';
import path from 'path';

dotenv.config();
const app = express();
app.use(cors());

const __dirname = path.resolve();

app.use(express.static(path.join(__dirname, '/public')));



const PORT = 3000;

app.use(bodyParser.json());

app.use("/", landingRoutes);
app.use("/admin", adminRoutes);
app.use("/api/admin", adminApiRoutes);


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});