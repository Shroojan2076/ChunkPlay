import express from "express";
import cors from "cors";
import ffmpeg from "fluent-ffmpeg";

const app = express();
const port = 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/stream", async (req, res) => {
    const url = req.query.url;
    const audioIndex = req.query.audioIndex || 0;
    const start = req.query.start || 0;

    res.setHeader('Content-Type', 'video/mp4');

    const command = ffmpeg(url)
        .inputOptions([`-ss ${start}`, '-reconnect 1', '-reconnect_streamed 1', '-reconnect_delay_max 5'])
        .outputOptions(['-map 0:v:0', `-map 0:a:${audioIndex}`, '-c:v copy', '-c:a aac', '-ac 2', '-b:a 192k', '-movflags frag_keyframe+empty_moov+default_base_moof'])
        .format('mp4')
        .on('start', (commandLine) => {
            console.log("Spawned FFmpeg with command: ", commandLine);
        })
        .on('error', (err) => {
            if (!err.message.includes('SIGKILL')) {
                console.error('FFmpeg streaming error:', err.message);
            }
            if (!res.headersSent) {
                res.status(500).end();
            }
        });
    command.pipe(res, { end: true });

    res.on('close', () => {
        command.kill('SIGKILL');
    })

})

app.post("/api/url", (req, res) => {
    const url = req.body.url;
    ffmpeg.ffprobe(url, (err, metadata) => {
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