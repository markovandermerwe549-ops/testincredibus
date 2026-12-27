// Night Windows: tap a window and it flips, with the windows beside it. Light the whole building and morning comes.
const P = (light, dark) => ({ light, dark }), FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const NIGHT = "#141B4D", FRONT = "#2A3585", LIT = "#FFD23F", MORNING = P("#7CCBFF", "#14508F"), DAWN_INK = P("#0C1136", "#FFFFFF");
const PARS = [3, 4, 4, 5, 5, 6, 7];   // taps that light each building of a street of 7
const parOf = no => PARS[(no - 1) % 7];
const sizeOf = f => (f === "small" || f === "medium" ? 3 : 5);
const flip = (lit, i, n) => lit.map((on, k) => {
  const dr = Math.abs(Math.floor(k / n) - Math.floor(i / n)), dc = Math.abs(k % n - i % n);
  return dr + dc <= 1 ? 1 - on : on;
});
const build = (n, picks) => picks.reduce((lit, i) => flip(lit, i, n), Array(n * n).fill(1));   // from all lit, so it can always be solved
const scramble = (n, count) => {
  for (;;) {
    const all = Array.from({ length: n * n }, (_, i) => i), picks = [];
    while (picks.length < count) picks.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
    const lit = build(n, picks);
    if (lit.includes(0)) return lit;
  }
};
const count = (n, one) => n + " " + (n === 1 ? one : one + "s");

widget = {
  layout: 2,
  initialState: { b3: { lit: build(3, [0, 5, 7]), taps: 0, no: 1 }, b5: { lit: build(5, [6, 13, 22]), taps: 0, no: 1 } },
  actions: {
    tap(ctx, { i }) {
      const n = sizeOf(ctx.family), b = ctx.state["b" + n];
      if (!b.lit.includes(0)) return;
      b.lit = flip(b.lit, i, n);
      b.taps += 1;
    },
    next(ctx) {
      const n = sizeOf(ctx.family), key = "b" + n, b = ctx.state[key], no = b.lit.includes(0) ? b.no : b.no + 1;
      ctx.state[key] = { lit: scramble(n, parOf(no)), taps: 0, no };
    },
  },
  leftOut: { small: ["next"] },   // small has it once all is lit
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, n = sizeOf(f), b = ctx.state["b" + n];
    const dark = b.lit.filter(on => !on).length, won = dark === 0, par = parOf(b.no);
    const ink = won ? DAWN_INK : "#FFFFFF", soft = won ? P("#0C1136C4", "#FFFFFFD0") : "#FFFFFFC4", ground = won ? MORNING : NIGHT;
    const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
    const word = won ? "All lit!" : dark + " dark";
    const hero = (font, o) => t(word, font, "bold", { contentTransition: "numericText", accentable: true, ...o });
    const taps = won ? "Lit in " + count(b.taps, "tap") : count(b.taps, "tap") + ", par " + par;
    const sky = font => Icon(won ? "sun" : "moon", { font, style: "fill", color: won ? P("#8A4B00", LIT) : LIT, effect: { value: b.no }, label: won ? "Morning" : "Night" });
    const button = (label, o = {}) => Button({ action: "next" }, t(label, 15, "semibold", won
      ? { color: P("#FFFFFF", "#0C1136"), background: ink, height: 40, padding: { horizontal: 16 }, clip: "capsule", ...o }
      : { height: 40, padding: { horizontal: 16 }, border: { color: "#FFFFFF66", width: 1 }, clip: "capsule", ...o }));
    // 1 window: 2 panes. Lit is solid, dark is faint, so it also reads with no color
    const pane = (on, i, w, h) => {
      const glass = side => RoundedRectangle({ radius: 4, fill: on ? LIT : { color: "#FFFFFF", opacity: 0.25 }, width: (w - 3) / 2, height: h, id: "w" + i + side });
      const face = { spacing: 3, width: w, height: h };
      const label = "Window " + (i + 1) + (on ? ", lit" : ", dark");
      return won ? HStack({ ...face, label }, glass("a"), glass("b")) : Button({ action: "tap", args: { i }, style: "plain", label }, HStack(face, glass("a"), glass("b")));
    };
    const board = (w, h, gap) => VStack({ spacing: gap }, Array.from({ length: n }, (_, r) =>
      HStack({ spacing: gap }, Array.from({ length: n }, (_, c) => pane(b.lit[r * n + c], r * n + c, w, h)))));
    const root = { containerBackground: { linear: [ground, ground] }, tint: LIT, color: ink, design: "rounded", ...FULL };

    if (f === "small") return won
      ? VStack({ ...root, padding: 4, align: "leading", spacing: 0 }, sky(28), hero(20, LEFT), t(taps, 15, "regular", { color: soft, margin: { top: 4 } }), Spacer({ minLength: 0 }),
        VStack({ margin: { horizontal: -4, bottom: -4 }, maxWidth: "infinity" }, button("Next", { height: 36, maxWidth: "infinity" })))
      : VStack({ ...root, spacing: 5 }, HStack({ height: 19, padding: { horizontal: 4, top: 2 }, maxWidth: "infinity" }, hero(15, LEFT), t("Par " + par, 13, "regular", { color: soft })), board((W - 42) / 3, 32, 5));

    // the building runs off the widget's edge, the sky holds the words
    const front = (x, y, w, h, ...kids) => ZStack({ width: w, height: h, offset: { x, y } }, Rectangle({ fill: FRONT, width: w, height: h }), kids);
    const page = (...kids) => ZStack({ ...root, fullBleed: true, padding: 0, align: "topLeading", frameAlign: "topLeading" }, kids);
    if (f === "medium") return page(
      front(0, 0, H, H, board((H - 48) / 3, (H - 48) / 3, 8)),
      VStack({ align: "leading", spacing: 4, width: W - H - 40, height: H - 36, offset: { x: H + 20, y: 20 }, frameAlign: "topLeading" },
        HStack({ ...LEFT }, t("Building " + b.no, 15, "regular", { color: soft, ...LEFT }), sky(17)), hero(28), t(taps, 15, "regular", { color: soft }), Spacer({ minLength: 0 }),
        VStack({ margin: { horizontal: -4 }, maxWidth: "infinity" }, button(won ? "Next building" : "New lights", { height: 36, maxWidth: "infinity" }))));

    const head = w => HStack({ width: w, height: 60 }, VStack({ align: "leading", spacing: 4, ...LEFT }, HStack({ spacing: 8 }, hero(28), sky(20)), t("No. " + b.no + " · " + taps, 15, "regular", { color: soft })), button(won ? "Next" : "New", { width: 72, padding: 0 }));
    // the street: 7 buildings, as high as their par. Done ones are solid
    const first = b.no - (b.no - 1) % 7, done = no => no < b.no || (no === b.no && won);
    const street = (w, h) => VStack({ align: "leading", spacing: 8, width: w }, t("This street, taps to par", 15, "semibold"),
      HStack({ align: "bottom", spacing: 8, height: h - 26 }, PARS.map((p, i) => { const no = first + i, now = no === b.no;
        return VStack({ spacing: 4 }, t(p, 13, now ? "bold" : "regular", { color: now ? ink : soft }),
          Rectangle({ fill: done(no) ? (won ? P("#0C1136", LIT) : LIT) : { color: ink, opacity: now ? 0.6 : 0.3 }, width: (w - 48) / 7, height: (h - 46) * p / 7, label: "Building " + no + (done(no) ? ", lit" : now ? ", now" : ", to come") })); })));
    if (f === "large") return page(VStack({ offset: { x: 20, y: 16 } }, head(W - 36)), front(0, 88, W, H - 88, board((W - 64) / 5, (H - 88 - 64) / 5, 8)));
    if (f === "extraLarge") return page(VStack({ offset: { x: 20, y: 16 } }, head(W - 36)), VStack({ offset: { x: 20, y: 96 } }, street(W - 40, 144)), front(0, 256, W, H - 256, board((W - 64) / 5, (H - 256 - 64) / 5, 8)));
    const half = W / 2;   // the wide size of an iPad: building at the left, sky at the right
    return page(front(0, 0, half, H, board((half - 64) / 5, (H - 64) / 5, 8)), VStack({ offset: { x: half + 20, y: 16 } }, head(half - 36)), VStack({ offset: { x: half + 20, y: 108 } }, street(half - 40, H - 128)));
  },
  extraWide: ctx => widget.render(ctx),
};
