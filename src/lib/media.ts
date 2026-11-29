// Image catalogue for the supplied VESPER material.
// Files in /public/media are resized JPEG copies of the designer's PNGs
// (vNN-lg.jpg ≤ 2000px, vNN-md.jpg ≤ 900px). Original files are untouched.

export type Category = "product" | "details" | "campaign" | "mood";
export type World = "shared" | "post" | "cyber";

export type Media = {
  id: string;
  w: number;
  h: number;
  cat: Category;
  world: World;
  title: string;
  desc: string;
};

export const CATEGORY_LABEL: Record<Category, string> = {
  product: "Product",
  details: "Details",
  campaign: "Campaign",
  mood: "Mood",
};

export const WORLD_LABEL: Record<World, string> = {
  shared: "Shared",
  post: "Post-Apocalypse",
  cyber: "Cyberpunk",
};

export const FILTERS: Array<"all" | Category> = ["all", "product", "details", "campaign", "mood"];
export const WORLDS: Array<"all" | Exclude<World, "shared">> = ["all", "post", "cyber"];

/**
 * Opening film (copied from the supplied mp4 into /public/film/).
 * Set to null to fall back to the labelled placeholder sequence of stills.
 */
export const PROLOGUE_FILM: string | null = "/film/prologue.mp4";

export const PLACEHOLDER_FILM_FRAMES = ["v33", "v18", "v21", "v19", "v32", "v31", "v26"];

export const MEDIA: Media[] = [
  { id: "v01", w: 1824, h: 2288, cat: "campaign", world: "post", title: "Dune Study I", desc: "Field jacket, eroded stone and the silver frame in clean light." },
  { id: "v02", w: 928, h: 1152, cat: "product", world: "shared", title: "Three-Quarter View", desc: "The full silhouette in studio light, from lens rim to infinity hinge." },
  { id: "v03", w: 1824, h: 2288, cat: "campaign", world: "post", title: "Dune Study II", desc: "Eroded spires behind, gradient lenses in front." },
  { id: "v04", w: 1824, h: 2288, cat: "details", world: "post", title: "Light on the Lens", desc: "Hard sun on the polished rim and the amber-to-clear lens gradient." },
  { id: "v05", w: 1824, h: 2288, cat: "campaign", world: "shared", title: "Blue Hour", desc: "Under an open sky, the frame reads as jewellery." },
  { id: "v06", w: 1824, h: 2288, cat: "product", world: "post", title: "Silver on Sandstone", desc: "The frame at rest on weathered rock." },
  { id: "v07", w: 2048, h: 2048, cat: "product", world: "shared", title: "Four Elevations", desc: "Front, side, top and perspective views of the frame." },
  { id: "v08", w: 1086, h: 1448, cat: "mood", world: "cyber", title: "Crystal Light", desc: "Refracted light and cut crystal in violet." },
  { id: "v09", w: 1122, h: 1402, cat: "details", world: "shared", title: "Bridge and Nose Pads", desc: "The sculpted bridge and its clear pads." },
  { id: "v10", w: 1086, h: 1448, cat: "product", world: "shared", title: "Front, Dark Field", desc: "Head-on in darkness, tortoiseshell temples framing the silver front." },
  { id: "v11", w: 1254, h: 1254, cat: "product", world: "shared", title: "Front Elevation", desc: "The lens line rising at the outer edges." },
  { id: "v12", w: 1774, h: 887, cat: "details", world: "shared", title: "Lens Gradient", desc: "Violet to clear, beneath the polished rim." },
  { id: "v13", w: 1672, h: 941, cat: "campaign", world: "shared", title: "Wind Study", desc: "The frame holds its line while everything else moves." },
  { id: "v14", w: 1563, h: 1006, cat: "campaign", world: "post", title: "Golden Hour", desc: "Late sun over the dunes, warmed through the amber lens." },
  { id: "v15", w: 1122, h: 1402, cat: "mood", world: "post", title: "Ridge at Dusk", desc: "Balanced on a ridge against an orange sky." },
  { id: "v16", w: 1086, h: 1448, cat: "mood", world: "post", title: "Edge of Light", desc: "The silhouette suspended between two rocks." },
  { id: "v17", w: 941, h: 1672, cat: "mood", world: "shared", title: "Suspension", desc: "Four frames in slow descent." },
  { id: "v18", w: 1086, h: 1448, cat: "campaign", world: "post", title: "Wasteland Runner", desc: "Crossing the red plain: armour, cloth and silver." },
  { id: "v19", w: 1536, h: 1024, cat: "campaign", world: "post", title: "Dusk Horizon", desc: "The light leaves the desert; the lens keeps a trace of it." },
  { id: "v20", w: 1086, h: 1448, cat: "campaign", world: "post", title: "From Above", desc: "Braids, utility straps and a mirrored gaze." },
  { id: "v21", w: 1086, h: 1448, cat: "campaign", world: "post", title: "Standing Figure", desc: "A full silhouette at twilight." },
  { id: "v22", w: 1672, h: 941, cat: "mood", world: "post", title: "Machine at Sunset", desc: "A worn vehicle at rest on the ridge." },
  { id: "v23", w: 1672, h: 941, cat: "campaign", world: "post", title: "At Rest", desc: "Reclining on the machine against a low sun." },
  { id: "v24", w: 1672, h: 941, cat: "product", world: "cyber", title: "Neon Study", desc: "The silver form under magenta and cyan." },
  { id: "v25", w: 1672, h: 941, cat: "mood", world: "cyber", title: "Neon Drift", desc: "Light trails and reflections around the frame." },
  { id: "v26", w: 1122, h: 1402, cat: "campaign", world: "cyber", title: "Night Signal", desc: "Neon on skin and metal." },
  { id: "v27", w: 1086, h: 1448, cat: "campaign", world: "shared", title: "Open Sky", desc: "Black technical knit against a clear blue sky." },
  { id: "v28", w: 1122, h: 1402, cat: "mood", world: "post", title: "Motion Trace", desc: "Long exposure in amber." },
  { id: "v29", w: 1448, h: 1086, cat: "details", world: "post", title: "Frame on Face", desc: "The frame following the contour of the cheek." },
  { id: "v30", w: 1824, h: 2288, cat: "campaign", world: "shared", title: "White Field", desc: "The silver frame at its most precise." },
  { id: "v31", w: 928, h: 1152, cat: "mood", world: "cyber", title: "Vertical City", desc: "A craft drifting between neon towers." },
  { id: "v32", w: 816, h: 1451, cat: "mood", world: "cyber", title: "Canyon of Light", desc: "Looking down through the city at night." },
  { id: "v33", w: 832, h: 1248, cat: "mood", world: "post", title: "Crossing", desc: "A lone figure and a machine on the dunes." },
  { id: "v34", w: 1440, h: 922, cat: "campaign", world: "post", title: "Into the Wind", desc: "Close in the desert wind, the frame catching the light." },
];

export const MEDIA_BY_ID: Record<string, Media> = Object.fromEntries(MEDIA.map((m) => [m.id, m]));

/**
 * Editorial order of the archive. v25 (the last image of the Cyberpunk reel) comes
 * first: the Cyberpunk scene hands that image over to its tile, so it must sit in the top row.
 */
export const ARCHIVE_ORDER = [
  "v25", "v06", "v26", "v13", "v09", "v22", "v02", "v18", "v12", "v31",
  "v11", "v04", "v24", "v07", "v19", "v15", "v01", "v33", "v29", "v10",
  "v21", "v28", "v05", "v17", "v23", "v08", "v14", "v32", "v20", "v16",
  "v30", "v03", "v27",
];

/** Keyframes of the opening film, one per ~second, in order (public/film/keys). */
export const FILM_KEYS = Array.from({ length: 24 }, (_, k) => `/film/keys/k${String(k).padStart(2, "0")}.jpg`);

export const ratio = (id: string) => MEDIA_BY_ID[id].w / MEDIA_BY_ID[id].h;
export const src = (id: string, size: "lg" | "md" = "lg") => `/media/${id}-${size}.jpg`;

/**
 * Campaign compositions. Model images are stand-ins from the supplied set until the
 * final model references (32 / 33) arrive: replace the ids here and nothing else.
 *  - The Cyberpunk "portrait" frame hands its image to the archive tile of the same id.
 */
export const CAMPAIGN = {
  // Post-Apocalypse is laid out as a free canvas (POST_CANVAS in Experience.tsx, from Figma).
  post: { product: "v28" },
  // The last reel image of Cyberpunk flies into its archive tile.
  cyber: { portrait: "v26", product: "v24", detail: "v08", city: "v32", reel: ["v31", "v10", "v09", "v25"] },
} as const;

export const HANDOFF_TILE = CAMPAIGN.cyber.reel[CAMPAIGN.cyber.reel.length - 1];

export const SCENES = [
  { name: "Prologue", note: "Opening film", preview: "v33" },
  { name: "Vesper", note: "A study in form and perception", preview: "v11" },
  { name: "About", note: "Eyewear as a sculptural statement", preview: "v06" },
  { name: "Post-Apocalypse", note: "01 / Campaign", preview: "v22" },
  { name: "Cyberpunk", note: "02 / Campaign", preview: "v26" },
  { name: "Archive", note: "Form, detail and visual identity", preview: "v07" },
  { name: "Outro", note: "Beyond the way we see", preview: "v28" },
  { name: "Process", note: "From prompt to page", preview: "v07" },
];

/* ------------------------------------------------------------------ */
/* Spec-sheet captions: "VSP-028.PA / MOTION TRACE • AMBER GRADIENT •   */
/* STUDIO • 2026 • SEOUL, KR". Lens, shoot and place are written for   */
/* mood and are easy to replace with real values per image.           */
/* ------------------------------------------------------------------ */
const LENS = ["Amber gradient", "Violet gradient", "Silver wire", "Infinity hinge", "Smoke gradient", "Clear lens"];
const SHOOT: Record<Category, string> = { product: "Studio", details: "Macro", campaign: "Field", mood: "Motion" };
const PLACE: Record<World, string> = { post: "Mojave, US", cyber: "Tokyo, JP", shared: "Seoul, KR" };
const CODE: Record<World, string> = { post: "PA", cyber: "CP", shared: "VS" };
/** Frames marked "New frame", like a new project. */
export const NEW_FRAMES = new Set(["v34", "v28", "v26", "v17"]);

export function specCaption(id: string) {
  const m = MEDIA_BY_ID[id];
  const n = Number(id.slice(1));
  const shoot = m.world === "cyber" && m.cat === "campaign" ? "Neon" : SHOOT[m.cat];
  return {
    code: `VSP-${String(n).padStart(3, "0")}.${CODE[m.world]}`,
    line: [m.title, LENS[n % LENS.length], shoot, "2026", PLACE[m.world]].join(" • "),
    isNew: NEW_FRAMES.has(id),
  };
}
