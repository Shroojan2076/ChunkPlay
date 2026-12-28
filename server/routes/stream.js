import { Router } from "express";
import ffmpeg from "fluent-ffmpeg";


const router = Router();

router.get("/stream", async (req, res) => {
    const { url, audioIndex, start } = req.query;

    const inputOpts = [
        '-reconnect 1',
        '-reconnect_streamed 1',
        '-reconnect_delay_max 5',
        '-thread_queue_size 1024',
        `-ss ${start}`,
        '-noaccurate_seek'
    ];

    let command;

    try {
        res.setHeader('Content-Type', 'video/mp4');

        command = ffmpeg(url)
            .inputOptions(inputOpts)
            .outputOptions([
                '-map 0:v:0',
                `-map 0:a:${audioIndex}`,
                '-c:v copy',
                '-c:a aac',
                '-ac 2',
                '-b:a 192k',
                '-movflags frag_keyframe+empty_moov+default_base_moof',
                '-avoid_negative_ts make_zero',
                '-frag_duration 1000000',
                '-flush_packets 1'
            ])
            .format('mp4')
            .on('start', commandLine => {
                console.log("Spawned FFmpeg with command: ", commandLine);
            })
            .on('error', (err) => {
                if (!err.message.includes('SIGKILL')) {
                    console.error('FFmpeg streaming error:', err.message);
                }
                if (!res.headersSent) {
                    res.status(500).end();
                }
            })
            .on('end', () => {
                console.log("streaming Completed");
            })
        command.pipe(res, { end: true });
    } catch (err) {
        console.error("ZIP streaming error:", err);

        if (!res.headersSent) {
            res.status(500).json({
                error: "Failed to stream ZIP video",
                details: err.message
            });
        }
    }

    res.on('close', () => {
        command.kill('SIGKILL');
    })
})

export default router;