import express from "express";
import cors from "cors";
import streamRoutes from "./routes/stream.js";
import subtitleRoutes from './routes/subtitle.js';
import urlRoutes from './routes/url.js';
import zipUrlRoutes from './routes/zipUrl.js';
import zipStreamRoutes from './routes/zipStream.js';

const app = express();
const port = 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());


app.use('/api', streamRoutes);
// app.use('/api', subtitleRoutes)
app.use('/api', urlRoutes);

app.use('/zip', zipUrlRoutes)

app.use('/zip', zipStreamRoutes)

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
})