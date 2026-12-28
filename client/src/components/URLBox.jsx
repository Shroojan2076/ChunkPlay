export default function URLBox(props) {

    const apiUrl = import.meta.env.VITE_API_URL;

    async function handleSubmit(event) {
        event.preventDefault();

        if (props.isLoading) return;

        props.setIsLoading(true);
        props.setError("");
        props.setMetadata(null);

        try {
            const response = await fetch(`${apiUrl}/api/url`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ url: props.url.trim() }),
            });

            let data;

            try {
                data = await response.json();
            } catch {
                throw new Error("The server returned an invalid response.");
            }

            if (!response.ok) {
                throw new Error(
                    data?.error || data?.message ||
                    `Source analysis failed (HTTP ${response.status}).`
                );
            }

            if (!data?.metadata) {
                throw new Error("No media metadata was returned by the server.");
            }

            props.setMetadata(data.metadata);

        } catch (error) {
            console.error("Source analysis failed:", error);

            if (error instanceof TypeError) {
                props.setError(
                    "Unable to connect to the ChunkPlay server. Check that the server is running."
                );
            } else {
                props.setError(error.message || "Something went wrong while analyzing the source.");
            }

        } finally {
            props.setIsLoading(false);
        }
    }

    return (
        <form className="url-form" onSubmit={handleSubmit}>
            <label className="media-url" htmlFor="media-url">Source URL</label>
            <div className="url-input-row">
                <span className="url-icon">↗</span>
                <input
                    id="media-url"
                    type="url"
                    placeholder="https://example.com/movie.mkv"
                    value={props.url}
                    onChange={(event) => props.setURL(event.target.value)}
                    required
                />

                <button className="analyze-button" type="submit" disabled={props.isLoading}>
                    {props.isLoading ? "Analyzing..." : "Analyze Source"}
                </button>
            </div>
        </form>
    );
}
