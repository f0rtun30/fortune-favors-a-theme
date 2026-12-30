"On hold": BRAND_COLORS.warmAlert,
};

const TREND_SOURCES = [
// Starter example sources only — custom Trend Bridge cards accept any URL & label.
const STARTER_TREND_SOURCES = [
{ label: "Pinterest Trends", url: "http://trends.pinterest.com/" },
{ label: "Google Trends", url: "https://trends.google.com/home?hl=en-US" },
{ label: "Vogue", url: "https://www.vogue.com/fashion/trends" },
@@ -103,6 +104,21 @@ const STARTER_TREND_CARDS = [
},
];

function normalizeExternalUrl(raw) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getHostnameLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Trend link";
  }
}

async function uploadToImageKit(file) {
const authRes = await fetch("/api/imagekit-auth");
if (!authRes.ok) throw new Error("Failed to get upload signature");
@@ -827,7 +843,6 @@ export default function App() {
const closetScrollRef = useRef(null);
const shouldRestoreScrollRef = useRef(false);

  // Insights history (synced via app_state + localStorage fallback)
const [insightHistory, setInsightHistory] = useState(() => {
try {
const saved = localStorage.getItem("ffat_insights_history");
@@ -847,7 +862,8 @@ export default function App() {
});
const [trendKeywordDraft, setTrendKeywordDraft] = useState("");
const [trendImageDraft, setTrendImageDraft] = useState("");
  const [trendSourceDraft, setTrendSourceDraft] = useState(TREND_SOURCES[0].url);
  const [trendSourceUrlDraft, setTrendSourceUrlDraft] = useState("");
  const [trendSourceLabelDraft, setTrendSourceLabelDraft] = useState("");

const [favoriteIds, setFavoriteIds] = useState(() => {
try {
@@ -1282,23 +1298,29 @@ export default function App() {
const handleAddTrendCard = (e) => {
e.preventDefault();
const keyword = trendKeywordDraft.trim();
    const imageUrl = trendImageDraft.trim();
    const imageUrl = normalizeExternalUrl(trendImageDraft);
if (!keyword || !imageUrl) return;
    const sourceObj =
      TREND_SOURCES.find((s) => s.url === trendSourceDraft) || TREND_SOURCES[0];

    const fallbackSource =
      STARTER_TREND_SOURCES[0]?.url || "https://trends.google.com/home?hl=en-US";
    const sourceUrl = normalizeExternalUrl(trendSourceUrlDraft) || fallbackSource;
    const sourceLabel = trendSourceLabelDraft.trim() || getHostnameLabel(sourceUrl);

const nextCards = [
{
id: `trend-${Date.now()}`,
keyword,
imageUrl,
        sourceLabel: sourceObj.label,
        sourceUrl: sourceObj.url,
        sourceLabel,
        sourceUrl,
},
...customTrendCards,
];
setCustomTrendCards(nextCards);
setTrendKeywordDraft("");
setTrendImageDraft("");
    setTrendSourceUrlDraft("");
    setTrendSourceLabelDraft("");
syncAppState("trend_cards", nextCards);
};

@@ -2885,7 +2907,7 @@ export default function App() {
<div>
<h2 className="text-lg font-semibold">Style insights</h2>
<p className="text-xs text-stone-500 mt-0.5">
                  On-demand closet snapshots, gap checks, and visual trend links
                  On-demand closet snapshots, gap checks, and open trend links
</p>
</div>
<button
@@ -2898,7 +2920,6 @@ export default function App() {
</button>
</div>

            {/* Single card grid of generated snapshots, identified by creation date */}
{insightHistory.length === 0 ? (
<div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
<BarChart3 className="w-8 h-8 text-stone-300 mx-auto mb-3" />
@@ -3032,17 +3053,17 @@ export default function App() {
</div>
)}

            {/* Visual Trend Bridge */}
            {/* Visual Trend Bridge (open to any external URL) */}
<section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
<div>
<h3 className="text-base font-semibold">Trend bridge</h3>
<p className="text-xs text-stone-500">
                    Tap any trend keyword or source link to explore further
                    Starter examples below—add cards with any reference URL and label
</p>
</div>
<div className="flex flex-wrap gap-1.5">
                  {TREND_SOURCES.map((src) => (
                  {STARTER_TREND_SOURCES.map((src) => (
<a
key={src.label}
href={src.url}
@@ -3088,7 +3109,7 @@ export default function App() {

<form
onSubmit={handleAddTrendCard}
                className="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-4 gap-2"
                className="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-5 gap-2"
>
<input
type="text"
@@ -3104,17 +3125,20 @@ export default function App() {
onChange={(e) => setTrendImageDraft(e.target.value)}
className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
/>
                <select
                  value={trendSourceDraft}
                  onChange={(e) => setTrendSourceDraft(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  {TREND_SOURCES.map((s) => (
                    <option key={s.label} value={s.url}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <input
                  type="url"
                  placeholder="Any reference URL (optional)"
                  value={trendSourceUrlDraft}
                  onChange={(e) => setTrendSourceUrlDraft(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Source label (optional)"
                  value={trendSourceLabelDraft}
                  onChange={(e) => setTrendSourceLabelDraft(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
<button
type="submit"
className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-700"
