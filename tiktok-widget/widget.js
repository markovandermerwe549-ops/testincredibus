// A launcher for TikTok: iOS widgets cannot play video, so each part opens its page in the TikTok app.
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, WIDE = { maxWidth: "infinity", frameAlign: "leading" };
const P = (light, dark) => ({ light, dark });
const GROUND = P("#E0C8FE", "#2E1C41"), WELL = P("#CDA4FF", "#4A3163"), INK = P("#261736", "#F5EEFF"), GRAY = P("#261736BF", "#F5EEFFB8"), ACCENT = P("#5D258B", "#D7B6FF");
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });

const SITE = "https://www.tiktok.com";
const PLACES = [["Following", "/following", "users"], ["Explore", "/explore", "globe"], ["LIVE", "/live", "video-camera"]];
const TOPICS = ["Comedy", "Food", "Music", "Football", "Travel", "Pets", "Gaming", "Fitness", "DIY", "Movies", "Dance", "Science", "Cars", "Books", "Art", "Style", "Magic", "Nature", "Baking", "Tech", "History", "Hiking", "Skating", "Space"];
const SEARCHES = ["15 minute dinners", "iPhone tips", "Easy card tricks"];
const search = q => SITE + "/search?q=" + encodeURIComponent(q);

// The person's own topic stands first. The others move on at each shuffle.
const topicsOf = (ctx, n) => {
  const own = String(settingsOf(ctx).topic || "").trim(), turn = ctx.state.turn % TOPICS.length;
  const rest = TOPICS.map((_, i) => TOPICS[(turn + i) % TOPICS.length]).filter(x => x.toLowerCase() !== own.toLowerCase());
  return [...(own ? [{ name: own, url: search(own) }] : []), ...rest.map(x => ({ name: "#" + x.toLowerCase(), url: SITE + "/tag/" + x.toLowerCase() }))].slice(0, n);
};

// The upright clip: the way into the For You feed.
const clip = (w, h, icon, label) => ZStack({ width: w, height: h, background: ACCENT, cornerRadius: "concentric" },
  VStack({ spacing: 8 }, Icon("play", { font: icon, style: "fill", color: GROUND, accentable: true, label: "Play" }), label ? t(label, label === "For You" && w > 90 ? 20 : 13, "bold", { color: GROUND }) : null));
const key = (url, h, label, o = {}) => Link(url, HStack({ spacing: 8, height: h, maxWidth: "infinity", background: WELL, cornerRadius: 12, padding: { horizontal: 6 }, ...o }, label));
const shuffle = () => Button({ action: "shuffle", style: "plain" }, Icon("shuffle", { label: "Other topics", font: 17, color: GRAY, width: 32, height: 32, frameAlign: "trailing" }));
const pairs = list => list.reduce((rows, x, i) => (i % 2 ? rows[rows.length - 1].push(x) : rows.push([x]), rows), []);
const topicGrid = (ctx, n, h, font) => pairs(topicsOf(ctx, n)).map(row => HStack({ spacing: 8, height: h, margin: { horizontal: -4 } },
  row.map(x => key(x.url, h, t(x.name, font, "semibold", { contentTransition: "interpolate" })))));
const topicHead = () => HStack({ height: 32 }, t("Topics", 17, "semibold", WIDE), shuffle());
const placeRows = h => PLACES.map(([name, path, icon]) => key(SITE + path, h, [Icon(icon, { font: 17, color: INK }), t(name, 15, "semibold", WIDE)], { padding: { horizontal: 12 } }));
const top = h => HStack({ spacing: 12, height: h, margin: { horizontal: -4, top: -4 } },
  Link(SITE + "/foryou", clip(Math.round(h * 0.66), h, 48, "For You")),
  VStack({ align: "leading", spacing: 8, ...FULL }, t("TikTok", 28, "bold", { ...WIDE, height: h - 3 * 40 - 24 }), placeRows(40)));
const searches = h => VStack({ align: "leading", spacing: 0 }, t("Search for", 17, "semibold", { ...WIDE, height: 32 }),
  SEARCHES.map(q => Link(search(q), HStack({ spacing: 12, height: h, maxWidth: "infinity" }, Icon("magnifying-glass", { font: 17, color: ACCENT }), t(q, 15, "regular", WIDE)))));

widget = {
  layout: 2,
  settings: { topic: { title: "Topic", type: "text", default: "" } },
  initialState: { turn: 0 },
  leftOut: { small: ["shuffle"] },
  actions: { shuffle(ctx) { ctx.state.turn = (ctx.state.turn + 5) % TOPICS.length; } },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, h = ctx.height - 40;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, design: "rounded", padding: 4, ...FULL };
    if (f === "small") return VStack({ ...root }, Link(SITE + "/foryou", VStack({ align: "leading", spacing: 8, ...FULL },
      HStack({ align: "top", spacing: 4, height: h - 32, maxWidth: "infinity" }, t("TikTok", 17, "semibold", WIDE), clip(52, h - 32, 28)),
      t("For You", 20, "bold", { ...WIDE, height: 24 }))));
    if (f === "medium") return HStack({ ...root, padding: 0, spacing: 12 },
      Link(SITE + "/foryou", clip(64, h + 8, 34, "For You")),
      VStack({ align: "leading", spacing: 8, ...FULL },
        HStack({ height: 34, padding: { trailing: 4 } }, t("TikTok", 17, "semibold", WIDE), shuffle()),
        HStack({ spacing: 8, height: 40 }, PLACES.map(([name, path]) => key(SITE + path, 40, t(name, 13, "semibold"), { padding: 0, maxWidth: undefined, width: { Following: 88, Explore: 76 }[name] ?? ctx.width - 32 - 76 - 88 - 76 - 16 }))),
        HStack({ spacing: 8, height: 40 }, topicsOf(ctx, 2).map(x => key(x.url, 40, t(x.name, 13, "semibold", { contentTransition: "interpolate" }))))));
    if (f === "large") return VStack({ ...root, padding: { horizontal: 4, top: 4 }, align: "leading", spacing: 8 }, top(182), topicHead(), topicGrid(ctx, 4, 44, 15));
    if (f === "extraLarge") return VStack({ ...root, align: "leading", spacing: 8 }, top(182), topicHead(), topicGrid(ctx, 6, 42, 15), searches(35));
    return HStack({ ...root, spacing: 32 },
      VStack({ align: "leading", spacing: 8, ...FULL }, top(182), searches(33)),
      VStack({ align: "leading", spacing: 8, ...FULL }, topicHead(), topicGrid(ctx, 10, 49, 15)));
  },
};
