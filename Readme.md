# ChunkPlay

ChunkPlay is a web-based media player that allows users to stream video directly from a media URL without downloading the entire file beforehand.

The application uses FFmpeg for media processing and streaming, with a React-based frontend providing playback controls and media information.

## Features

- Stream video directly from a media URL.
- Analyze media files and retrieve video, audio, and subtitle metadata.
- View available audio and subtitle tracks.
- Switch between available audio tracks.
- Custom video player interface with playback controls.
- Playback speed adjustment.
- Seek and skip through video content.
- Backend support for streaming MKV files contained inside remote ZIP archives using HTTP Range Requests.

## Tech Stack

**Frontend**
- React
- Vite
- Media Chrome
- React Router

**Backend**
- Node.js
- Express.js
- FFmpeg
- Fluent FFmpeg
- Yauzl

## Project Structure

```text
ChunkPlay/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── ControlBar.jsx
│       │   ├── SkipButton.jsx
│       │   ├── MetadataTable.jsx
│       │   └── URLBox.jsx
│       ├── pages/
│       │   ├── Home.jsx
│       │   └── Player.jsx
│       └── services/
│
└── server/
    ├── routes/
    │   ├── stream.js
    │   ├── url.js
    │   ├── subtitle.js
    │   ├── zipStream.js
    │   └── zipUrl.js
    ├── services/
    │   └── remoteZip.js
    └── server.js
```

## Getting Started

### Prerequisites

- Node.js and npm
- FFmpeg installed and accessible from the system PATH

### 1. Clone the repository

```bash
git clone https://github.com/Shroojan2076/ChunkPlay.git
cd ChunkPlay
```

### 2. Set up the backend

```bash
cd server
npm install
node server.js
```

The backend runs on:

```text
http://localhost:3000
```

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

### 4. Environment Configuration

The frontend uses the `VITE_API_URL` environment variable to connect to the backend.

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:3000
```

## How It Works

1. The user provides a media URL.
2. The backend uses FFprobe to inspect the media and retrieve its metadata.
3. The frontend displays the available media information and tracks.
4. When playback begins, the backend uses FFmpeg to process the source and generate a stream.
5. The frontend receives and plays the generated video stream.

For remote ZIP archives, the backend uses HTTP Range Requests to access ZIP data without downloading the entire archive.

## License

This project is currently intended for personal development and experimentation.