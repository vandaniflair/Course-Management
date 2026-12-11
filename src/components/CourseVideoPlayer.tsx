
import { useEffect, useState } from "react";
import type { CourseVideo } from "../types/course";

interface CourseVideoPlayerProps {
  video: CourseVideo;
  token: string;
}

const CourseVideoPlayer = ({
  video,
  token,
}: CourseVideoPlayerProps) => {
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let objectUrl = "";

    const loadUploadedVideo = async () => {
      if (video.video_type !== "upload") {
        setUploadedVideoUrl("");
        setError("");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const fileUrl = video.video_url.startsWith("http")
          ? video.video_url
          : `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}${video.video_url}`;

        const response = await fetch(fileUrl, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load this video.");
        }

        const videoBlob = await response.blob();

        objectUrl = URL.createObjectURL(videoBlob);
        setUploadedVideoUrl(objectUrl);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Video loading failed"
        );
      } finally {
        setLoading(false);
      }
    };

    loadUploadedVideo();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [video.id, video.video_url, video.video_type, token]);

  const getEmbedUrl = () => {
    if (video.video_type === "youtube") {
      try {
        const url = new URL(video.video_url);
        let videoId = "";

        if (url.hostname.includes("youtu.be")) {
          videoId = url.pathname.slice(1);
        } else if (url.hostname.includes("youtube.com")) {
          videoId = url.searchParams.get("v") || "";

          if (!videoId && url.pathname.startsWith("/embed/")) {
            videoId = url.pathname.split("/")[2] || "";
          }
        }

        return videoId
          ? `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`
          : "";
      } catch {
        return "";
      }
    }

    if (video.video_type === "vimeo") {
      try {
        const url = new URL(video.video_url);
        const videoId = url.pathname.split("/").filter(Boolean).pop();

        return videoId && /^\d+$/.test(videoId)
          ? `https://player.vimeo.com/video/${videoId}`
          : "";
      } catch {
        return "";
      }
    }

    return "";
  };

  if (video.video_type === "upload") {
    if (loading) {
      return <div className="video-loading">Loading video...</div>;
    }

    if (error) {
      return <div className="video-player-error">{error}</div>;
    }

    if (!uploadedVideoUrl) {
      return <div className="video-loading">Preparing video...</div>;
    }

    return (
      <video
        key={video.id}
        className="course-video"
        src={uploadedVideoUrl}
        controls
        playsInline
      />
    );
  }

  const embedUrl = getEmbedUrl();

  if (!embedUrl) {
    return (
      <div className="video-player-error">
        Invalid video URL.
      </div>
    );
  }

  return (
    <iframe
      key={video.id}
      className="course-video"
      src={embedUrl}
      title={video.title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
};

export default CourseVideoPlayer;
