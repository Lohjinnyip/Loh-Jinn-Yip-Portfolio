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
//  Captions name the product on the packaging plus a short note on the
//  styling. Some file names are misspelled (adora-babo = Babor, adora-radesese
//  = Radiesse, adora-teonaxe = Teoxane, adora-tranx = Tranex); the captions
//  are correct.
// ============================================================================

export const GALLERY = [
  // Adora Clinic — product photography, shot and edited by me. These are
  // tall 738x1600 product images, so center-crop (not the default "center top")
  // keeps the product/branding framed instead of cutting it off.
  { id: "ad1", src: "/gallery/adora-babo.webp", alt: "Doctor Babor PRO concentrates on a gold birdcage stand", position: "center" },
  { id: "ad2", src: "/gallery/adora-clinic-spet.webp", alt: "Clinisept+ Skin spray on a Chinese porcelain plate", position: "center" },
  { id: "ad3", src: "/gallery/adora-electri.webp", alt: "Hyalual Electri in a pink gift box", position: "center" },
  { id: "ad4", src: "/gallery/adora-eptq.webp", alt: "e.p.t.q. S500 in a blue treatment tray", position: "center" },
  { id: "ad5", src: "/gallery/adora-face-mask.webp", alt: "Adora Clinic B5 Rescue Masque, chilled in the fridge", position: "center" },
  { id: "ad6", src: "/gallery/adora-karisma.webp", alt: "Karisma Rh Collagen with its display stand", position: "center" },
  { id: "ad7", src: "/gallery/adora-radesese.webp", alt: "Radiesse held in a gold and glass stand", position: "center" },
  { id: "ad8", src: "/gallery/adora-restylane.webp", alt: "Restylane Skinboosters Vital on a warm orange backdrop", position: "center" },
  { id: "ad9", src: "/gallery/adora-sente.webp", alt: "Senté Dermal Repair Cream by a ring-light mirror", position: "center" },
  { id: "ad10", src: "/gallery/adora-sunscreen.webp", alt: "Adora Clinic SPF 50+ sunscreen with dried flowers", position: "center" },
  { id: "ad11", src: "/gallery/adora-teonaxe.webp", alt: "Teoxane Redensity 2 beside a heart-shaped vase", position: "center" },
  { id: "ad12", src: "/gallery/adora-tranx.webp", alt: "RP Lab Tranex in a wicker case", position: "center" },
];
