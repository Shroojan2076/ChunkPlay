import { Router } from "express";
import ffmpeg from "fluent-ffmpeg";
import { PassThrough } from "stream";


const router = Router();

router.get('/subtitle', async (req, res) => {
    const { url, subIndex, start } = req.query;
    const offset = Number(start) || 0;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const inputOpts = [
        '-reconnect 1',
        '-reconnect_streamed 1',
        '-reconnect_delay_max 5'
    ]

    if (offset > 0) {
    inputOpts.unshift(`-ss ${Math.max(0, offset - 5)}`);
}

    let buffer = "";
    const stream = new PassThrough()

    stream.on('data', (chunk) => {
        buffer += chunk.toString('utf8').replace(/\r\n/g, "\n");

        let boundary;
        while ((boundary = buffer.indexOf("\n\n")) !== -1) {
            const block = buffer.slice(0, boundary).trim();
            buffer = buffer.slice(boundary + 2);

            const lines = block.split("\n");
            const timeIdx = lines.findIndex((l) => l.includes("-->"));
            if (timeIdx === -1) continue;

            const match = lines[timeIdx].match(
                /(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)/
            );
            if (!match) continue;

            const toSec = (h, m, s, ms) =>
                Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;

            const startSec = toSec(match[1], match[2], match[3], match[4]) - offset;
            const endSec = toSec(match[5], match[6], match[7], match[8]) - offset;

            if (endSec > 0) {
                const cuePayload = {
                    start: Math.max(0, startSec),
                    end: endSec,
                    text: lines.slice(timeIdx + 1).join("\n"),
                };
                res.write(`data: ${JSON.stringify(cuePayload)}\n\n`);
            }
        }
    });

    const command = ffmpeg(url)
        .inputOptions(inputOpts)
        .outputOptions([
            '-vn',
            '-an',
            `-map 0:s:${subIndex}`,
            '-copyts'
        ])
        .format('srt')
        .on('end', () => res.end())
        .on('error', (err) => {
            if (!err.message.includes('SIGKILL')) {
                console.error('FFmpeg subtitle error:', err.message);
            }
            res.end();
        });

    command.pipe(stream)

    res.on('close', () => {
        command.kill('SIGKILL')
    })
})

export default router;
