import { useEffect, useRef } from "react";
import "./SubmissionPhotos.css";

const photos = [
  { partId: 1, number: 9, alt: "Two friends with a basketball" },
  { partId: 2, number: 4, alt: "Friends outside a cabin in the snow" },
  { partId: 3, number: 2, alt: "Birthday gathering on a blue couch" },
  { partId: 4, number: 8, alt: "Group portrait in suits" },
  { partId: 5, number: 6, alt: "Friends taking a selfie by the water at sunset" },
  { partId: 6, number: 3, alt: "Portrait with the CN Tower behind a graffiti wall" },
];

type SubmissionPhotosProps = {
  partIds: number[];
  onClose: (partId: number) => void;
};

export default function SubmissionPhotos({ partIds, onClose }: SubmissionPhotosProps) {
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const group = groupRef.current;
    if (group && !group.contains(document.activeElement)) {
      group.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [partIds]);

  return (
    <div className="submission-photos" role="group" aria-label="Submission photos" ref={groupRef}>
      {photos.filter(({ partId }) => partIds.includes(partId)).map(({ partId, number, alt }) => (
        <div className="submission-photo-window" data-part={partId} key={partId}>
          <div className="submission-photo-toolbar">
            <button
              className="submission-photo-close"
              type="button"
              aria-label={`Close photo ${number}`}
              onClick={() => onClose(partId)}
            >
              ×
            </button>
          </div>
          <img src={`${import.meta.env.BASE_URL}submission-photos/${number}.jpg`} alt={alt} />
        </div>
      ))}
    </div>
  );
}
