import yauzl from 'yauzl';
import { Readable } from "node:stream";

class RemoteHttpReader extends yauzl.RandomAccessReader {
    constructor(url) {
        super();
        this.url = url;
    }

    async fetchRange(start, end) {
    const response = await fetch(this.url, {
        headers: {
            Range: `bytes=${start}-${end - 1}`,
            "Accept-Encoding": "identity"
        },
        redirect: "follow"
    });

    console.log("Requested:", `bytes=${start}-${end - 1}`);
    console.log("Status:", response.status);

    console.log(
        "Content-Range:",
        response.headers.get("content-range")
    );

    console.log(
        "Accept-Ranges:",
        response.headers.get("accept-ranges")
    );

    console.log("Final URL:", response.url);

    if (response.status !== 206) {
        throw new Error(
            `Range request failed: HTTP ${response.status}`
        );
    }

    return response;
}

    _read(buffer, offset, length, position, callback) {
        this.fetchRange(position, position + length)
            .then(async (response) => {
                const data = Buffer.from(
                    await response.arrayBuffer()
                );

                if (data.length !== length) {
                    throw new Error("Incomplete ZIP range response");
                }

                data.copy(buffer, offset);
                callback(null);
            })
            .catch(callback);
    }

    _readStreamForRange(start, end) {
        const self = this;

        async function* generate() {
            const response = await self.fetchRange(start, end);

            if (!response.body) {
                throw new Error("Empty ZIP response");
            }

            const stream = Readable.fromWeb(response.body);

            for await (const chunk of stream) {
                yield chunk;
            }
        }

        return Readable.from(generate());
    }
}

async function getRemoteFileSize(url) {
    const response = await fetch(url, {
        headers: {
            Range: "bytes=0-0"
        }
    });

    if (response.status !== 206) {
        throw new Error("Remote server does not support Range requests");
    }

    const contentRange = response.headers.get("content-range");

    const match = contentRange?.match(/bytes\s+\d+-\d+\/(\d+)/i);

    if (!match) {
        throw new Error("Could not determine remote ZIP size");
    }

    return Number(match[1]);
}

export async function openRemoteZip(url) {
    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Only HTTP and HTTPS URLs are supported");
    }

    const fileSize = await getRemoteFileSize(url);

    const reader = new RemoteHttpReader(url);

    return new Promise((resolve, reject) => {
        yauzl.fromRandomAccessReader(
            reader,
            fileSize,
            {
                lazyEntries: true,
                autoClose: false,
                decodeStrings: true,
                validateEntrySizes: true
            },
            (err, zipfile) => {
                if (err) return reject(err);

                resolve(zipfile);
            }
        );
    });
}

// Find MKV entry inside ZIP
export function findMkvEntry(zipfile) {
    return new Promise((resolve, reject) => {
        zipfile.on("error", reject);

        zipfile.on("entry", (entry) => {
            if (entry.fileName.toLowerCase().endsWith(".mkv")) {
                resolve(entry);
                return;
            }

            zipfile.readEntry();
        });

        zipfile.on("end", () => {
            reject(new Error("No MKV file found inside ZIP"));
        });

        zipfile.readEntry();
    });
}

// Open decompressed MKV stream
export function extractMkvStream(zipfile, entry) {
    return new Promise((resolve, reject) => {
        zipfile.openReadStream(entry, (err, stream) => {
            if (err) return reject(err);

            resolve(stream);
        });
    });
}

