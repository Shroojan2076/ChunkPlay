
import { Router } from "express";
import ffmpeg from "fluent-ffmpeg";

const router = Router();

router.post("/url", (req, res) => {
    const { url } = req.body || {};

    // 1. Validate input
    if (!url || typeof url !== "string") {
        return res.status(400).json({
            error: "Please provide a media URL."
        });
    }

    let parsedURL;

    try {
        parsedURL = new URL(url.trim());
    } catch {
        return res.status(400).json({
            error: "The URL is invalid. Please check the address."
        });
    }

    if (!["http:", "https:"].includes(parsedURL.protocol)) {
        return res.status(400).json({
            error: "Only HTTP and HTTPS media URLs are supported."
        });
    }

    console.log("Analyzing source:", parsedURL.href);

    // 2. Inspect media using FFprobe
    try {
        ffmpeg.ffprobe(parsedURL.href, (err, metadata) => {
            if (err) {
                console.error("FFprobe error:", err.message);

                const message = err.message.toLowerCase();

                // Unreachable source or network failure
                if (
                    /timed out|timeout/.test(message)
                ) {
                    return res.status(504).json({
                        error: "The source took too long to respond."
                    });
                }

                if (
                    /404|403|not found|forbidden|enotfound|econnrefused|econnreset|network is unreachable|connection refused|could not resolve/.test(message)
                ) {
                    return res.status(502).json({
                        error: "Unable to access this media source. The link may be unavailable or restricted."
                    });
                }

                // Unsupported, invalid or corrupted media
                if (
                    /invalid data found|moov atom not found|could not find codec parameters|unknown format|invalid argument/.test(message)
                ) {
                    return res.status(422).json({
                        error: "This source does not contain a supported or readable media file."
                    });
                }

                return res.status(502).json({
                    error: "Unable to analyze this media source."
                });
            }

            // 3. Validate detected streams
            const streams = metadata?.streams || [];

            const videoData = streams.find(
                (stream) => stream.codec_type === "video"
            );

            const audioData = streams.filter(
                (stream) => stream.codec_type === "audio"
            );

            const subtitleData = streams.filter(
                (stream) => stream.codec_type === "subtitle"
            );

            if (!videoData) {
                return res.status(422).json({
                    error: "No video stream was found in this source."
                });
            }

            // 4. Build metadata
            const cleanMetadata = {
                video: videoData,
                audio: audioData,
                subtitle: subtitleData,
                duration: metadata.format?.duration ?? 0,
                video_codec: videoData.codec_name,
                audioTracks: audioData.map((audio, index) => ({
                    index,
                    language:
                        audio.tags?.language ??
                        audio.tags?.LANGUAGE ??
                        null,
                    codec: audio.codec_name
                })),
                subtitleTracks: subtitleData.map((subtitle, index) => ({
                    index,
                    language:
                        subtitle.tags?.language ??
                        subtitle.tags?.LANGUAGE ??
                        null
                }))
            };

            console.log("Metadata received successfully.");

            return res.status(200).json({
                message: "Success",
                metadata: cleanMetadata
            });
        });
    } catch (error) {
        console.error("Source analysis failure:", error);

        if (!res.headersSent) {
            return res.status(500).json({
                error: "An unexpected server error occurred during source analysis."
            });
        }
    }
});

export default router;
