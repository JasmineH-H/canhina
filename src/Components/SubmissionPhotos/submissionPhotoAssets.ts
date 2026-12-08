import { preload } from "react-dom";

export const submissionPhotos = [
  { partId: 4, number: 8, width: 1200, height: 675, alt: "Group portrait in suits" },
  { partId: 6, number: 3, width: 979, height: 1200, alt: "Portrait with the CN Tower behind a graffiti wall" },
  { partId: 5, number: 6, width: 1200, height: 675, alt: "Friends taking a selfie by the water at sunset" },
  { partId: 1, number: 9, width: 675, height: 1200, alt: "Two friends with a basketball" },
  { partId: 3, number: 2, width: 1200, height: 800, alt: "Birthday gathering on a blue couch" },
  { partId: 2, number: 4, width: 1200, height: 900, alt: "Friends outside a cabin in the snow" },
].map((photo) => ({
  ...photo,
  src: `${import.meta.env.BASE_URL}submission-photos/${photo.number}.webp`,
}));

export function preloadSubmissionPhotos() {
  for (const { src } of submissionPhotos) {
    preload(src, { as: "image", type: "image/webp", fetchPriority: "low" });
  }
}
