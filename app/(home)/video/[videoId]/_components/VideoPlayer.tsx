"use client";

export default function VideoPlayer({videoId}:{videoId:string}) {
  return (
    <div style={{ position: "relative", paddingTop: "56.25%", width: "100%" }}>
      <iframe
        src={`https://iframe.mediadelivery.net/embed/407570/${videoId}?autoplay=true&loop=false&muted=false&preload=true&responsive=true`}
        loading="lazy"
        style={{
          border: "none",
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        }}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture:fullscreen; orientation-lock"
        allowFullScreen
      ></iframe>
    </div>
  );
}
