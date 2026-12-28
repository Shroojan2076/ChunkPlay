import { Router } from "express";
import ffmpeg from "fluent-ffmpeg";

import {
    openRemoteZip,
    findMkvEntry,
    extractMkvStream
} from "../services/remoteZip.js";

const router = Router();

router.post("/url", async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({
            error: "URL is required"
        });
    }

    let zipfile;
    let mkvStream;

    try {
        console.log("Opening remote ZIP...");

        zipfile = await openRemoteZip(url);

        const entry = await findMkvEntry(zipfile);

        console.log("Found MKV:", entry.fileName);

        mkvStream = await extractMkvStream(zipfile, entry);

        console.log("Passing decompressed MKV to FFprobe...");

        ffmpeg.ffprobe(mkvStream, (err, metadata) => {
            if (err) {
                console.error("FFprobe error:", err.message);

                if (!res.headersSent) {
                    res.status(500).json({
                        error: "Failed to probe internal MKV",
                        details: err.message
                    });
                }

                return;
            }

            const videoData = metadata.streams.find(
                s => s.codec_type === "video"
            );

            const audioData = metadata.streams.filter(
                s => s.codec_type === "audio"
            );

            const subtitleData = metadata.streams.filter(
                s => s.codec_type === "subtitle"
            );

            const cleanMetadata = {
                video: videoData,
                audio: audioData,
                subtitle: subtitleData,

                duration: metadata.format.duration,

                video_codec: videoData?.codec_name,

                audioTracks: audioData.map((audio, index) => ({
                    index,
                    language:
                        audio.tags?.language ??
                        audio.tags?.LANGUAGE,
                    codec: audio.codec_name
                })),

                subtitleTracks: subtitleData.map((subtitle, index) => ({
                    index,
                    language:
                        subtitle.tags?.language ??
                        subtitle.tags?.LANGUAGE
                }))
            };

            console.log("Metadata received successfully.");

            res.status(200).json({
                message: "Success",
                metadata: cleanMetadata
            });
        });

    } catch (err) {
        console.error("ZIP processing error:", err);

        if (!res.headersSent) {
            res.status(500).json({
                error: "ZIP processing failed",
                details: err.message
            });
        }
    }

    res.on("close", () => {
        if (mkvStream && !mkvStream.destroyed) {
            mkvStream.destroy();
        }

        if (zipfile) {
            zipfile.close();
        }
    });
});

export default router;
