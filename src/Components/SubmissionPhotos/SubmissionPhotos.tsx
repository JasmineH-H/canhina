import { type CSSProperties, useEffect, useRef } from "react";
import { submissionPhotos } from "./submissionPhotoAssets";
import "./SubmissionPhotos.css";

type SubmissionPhotosProps = {
  partIds: number[];
  onClose: (partId: number) => void;
};

type PhotoPosition = CSSProperties & {
  "--stack-depth": number;
  "--stack-offset": number;
};

export default function SubmissionPhotos({ partIds, onClose }: SubmissionPhotosProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const visiblePhotos = submissionPhotos.filter(({ partId }) => partIds.includes(partId));

  useEffect(() => {
    const group = groupRef.current;
    if (group && !group.contains(document.activeElement)) {
      group.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [partIds]);

  return (
    <div className="submission-photos" role="group" aria-label="Submission photos" ref={groupRef}>
      {visiblePhotos.map(({ partId, number, src, width, height, alt }, index) => {
        const position: PhotoPosition = {
          "--stack-depth": visiblePhotos.length - index,
          "--stack-offset": (visiblePhotos.length - 1) / 2 - index,
        };

        return (
          <div className="submission-photo" data-part={partId} key={partId} style={position}>
            <img src={src} width={width} height={height} alt={alt} />
            <button
              className="submission-photo-close"
              type="button"
              aria-label={`Close photo ${number}`}
              onClick={() => onClose(partId)}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
