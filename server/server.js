import express from "express";
import cors from "cors";
import ffmpeg from "fluent-ffmpeg";

const app = express();
const port = 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.post("/api/url", (req, res) => {
    const url = req.body.url;
    ffmpeg.ffprobe(url,
        [
            '-user_agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            '-probesize', '5000000',      
            '-analyzeduration', '5000000'
        ],
        (err, metadata) => {
            if (err) {
                console.error("FFprobe error: ", err.message);
                return res.status(500).json({
                    error: "Failed to probe video URL",
                    details: err.message
                });
            }

            console.log("Metadata recieved successfully.");
            const videoData = metadata.streams.find((s) => s.codec_type === "video");
            const audioData = metadata.streams.filter((s) => s.codec_type === "audio");
            const subtitleData = metadata.streams.filter((s) => s.codec_type === "subtitle");
            const cleanMetadata = {
                video: videoData,
                audio: audioData,
                subtitle: subtitleData,
                duration: metadata.format.duration,
                video_codec: videoData.codec_name,
                audioTracks: audioData.map((audio, index) => {
                    return {
                        index: index,
                        language: audio.tags.language,
                        codec: audio.codec_name
                    }
                }),
                subtitleTracks: subtitleData.map((subtitle, index) => {
                    return {
                        index: index,
                        language: subtitle.tags.language
                    }
                })
            }
            console.log(cleanMetadata);
            res.status(200).json({
                message: "Success",
                metadata: cleanMetadata
            })
        });
})

app.listen(port, () => {
    console.log(`Server running on port ${port}`)
})