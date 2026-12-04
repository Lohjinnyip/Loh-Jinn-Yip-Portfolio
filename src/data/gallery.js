// ============================================================================
//  EDIT THIS FILE TO ADD YOUR GALLERY PICTURES
// ============================================================================
//
//  One entry per image. Fields:
//    id      : any unique string
//    src     : image path. Put files in /public/gallery/ and reference them as
//              "/gallery/myphoto.webp". You can also use a full https:// URL.
//    alt     : short description (used for accessibility + shown as caption)
//    span    : (optional) "wide" makes the tile span 2 columns, "tall" spans
//              2 rows, "big" spans both. Use sparingly for a nice mosaic look.
//    position: (optional) CSS object-position for the thumbnail crop, e.g.
//              "center" or "center 60%". Default is "center top" (keeps heads).
//
//  Tip: drop raw JPG/PNG into /public/gallery and run `npm run compress-gallery`
//  to shrink them to web-friendly .webp before committing.
//
//  NOTE: captions below are placeholders derived from the file names — rename
//  them to whatever you'd like shown under each photo.
// ============================================================================

export const GALLERY = [
  // Adora Clinic — product photography, shot and edited by me. These are
  // tall 738x1600 product images, so center-crop (not the default "center top")
  // keeps the product/branding framed instead of cutting it off.
  { id: "ad1", src: "/gallery/adora-babo.webp", alt: "Adora - Babo", position: "center" },
  { id: "ad2", src: "/gallery/adora-clinic-spet.webp", alt: "Adora - Clinic Spet", position: "center" },
  { id: "ad3", src: "/gallery/adora-electri.webp", alt: "Adora - Electri", position: "center" },
  { id: "ad4", src: "/gallery/adora-eptq.webp", alt: "Adora - EPTQ", position: "center" },
  { id: "ad5", src: "/gallery/adora-face-mask.webp", alt: "Adora - Face Mask", position: "center" },
  { id: "ad6", src: "/gallery/adora-karisma.webp", alt: "Adora - Karisma", position: "center" },
  { id: "ad7", src: "/gallery/adora-radesese.webp", alt: "Adora - Radesese", position: "center" },
  { id: "ad8", src: "/gallery/adora-restylane.webp", alt: "Adora - Restylane", position: "center" },
  { id: "ad9", src: "/gallery/adora-sente.webp", alt: "Adora - Sente", position: "center" },
  { id: "ad10", src: "/gallery/adora-sunscreen.webp", alt: "Adora - Sunscreen", position: "center" },
  { id: "ad11", src: "/gallery/adora-teonaxe.webp", alt: "Adora - Teonaxe", position: "center" },
  { id: "ad12", src: "/gallery/adora-tranx.webp", alt: "Adora - Tranx", position: "center" },
];
