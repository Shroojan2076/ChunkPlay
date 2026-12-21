import React, { useState } from "react";

export default function VideoPlayer(props) {

    return (
        <div style={{maxWidth: "800px", margin: "0 auto"}}>
            <video 
            src={props.url} 
            controls
            playsInline
            preload="metadata"
            style={{width: "100%", borderRadius: "8px"}}
            >
                Your browser does not support the video tag.
            </video>
        </div>
    );
}
