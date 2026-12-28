import { Router } from "express";
import ffmpeg from "fluent-ffmpeg";

import {
    openRemoteZip,
    findMkvEntry,
    extractMkvStream
} from "../services/remoteZip.js";

const router = Router();

router.get("/stream", async (req, res) => {
    const { url, audioIndex = 0, start = 0 } = req.query;

    if (!url) {
        return res.status(400).json({
            error: "URL is required"
        });
    }

    let zipfile;
    let mkvStream;
    let command;
    try {
        zipfile = await openRemoteZip(url);

        const entry = await findMkvEntry(zipfile);

        console.log("Found MKV:", entry.fileName)
        console.log("ZIP ENTRY DETAILS:", {
    fileName: entry.fileName,
    compressionMethod: entry.compressionMethod,
    compressedSize: entry.compressedSize,
    uncompressedSize: entry.uncompressedSize,
    localHeaderOffset: entry.relativeOffsetOfLocalHeader
});

        mkvStream = await extractMkvStream(zipfile, entry)

        res.setHeader('Content-Type', 'video/mp4');

        command = ffmpeg(mkvStream)
        .inputOptions([
            '-thread_queue_size 1024'
        ])
        .outputOptions([
            `-ss ${start}`,
            '-map 0:v:0',
            `-map 0:a:${audioIndex}`,
            '-c:v copy',
            '-c:a aac',
            '-ac 2',
            '-b:a 192k',
            '-movflags frag_keyframe+empty_moov+default_base_moof',
            '-avoid_negative_ts make_zero',
            '-frag_duration 2000000',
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

    command.pipe(res, { end: true})
    } catch (err) {
        console.error("ZIP streaming error:", err);

        if (!res.headersSent) {
            res.status(500).json({
                error: "Failed to stream ZIP video",
                details: err.message
            });
        }
    }

    res.on("close", () => {
        if (command) {
            command.kill("SIGKILL");
        }

        if (mkvStream && !mkvStream.destroyed) {
            mkvStream.destroy();
        }

        if (zipfile) {
            zipfile.close();
        }
    });
})

export default router;