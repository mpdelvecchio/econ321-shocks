// The two examples from Chapter 14 (slides 52-66), broken into stages.
//
// Stage kinds:
//   read      - text to read, then Continue
//   question  - multiple choice (Try again / Niccceeee)
//   graph     - scenario + graph; for each shift: pick the line, drag the new
//               line into place, pick its label
//   submit    - name + comments, sent to the Google Sheet
//
// Shift `mode`:
//   "dir"   - any shift in the right direction counts; the line then snaps to
//             the slide's position
//   "point" - the new line has to pass through a specific point (within `tol`)

function buildStages() {
  const EX1 = "Example 1 · Shocks affecting the asset market";
  const EX2 = "Example 2 · Shocks affecting the goods market";

  // ---- Axes ($...$ = italic math) ----
  const BOND_AXES = { y: ["Market", "price of", "asset ($MP$)"], x: ["Quantity of Bonds"] };
  const MONEY_AXES = { y: ["Real", "Interest", "rate ($r$)"], x: ["Real Quantity of Money,", "$M/P$"] };
  const ISLM_AXES = { y: ["Real", "Interest", "rate ($r$)"], x: ["Output, $Y$"] };
  const SI_AXES = { y: ["Real", "Interest", "rate ($r$)"], x: ["Desired saving and", "investment"] };

  // ---- Example 1 geometry ----
  const D1 = sl("D1", "D_1", "D", 345, 267, 0.8, 170, 445, { p: 2, dx: 30, dy: -6 });
  const S1 = sl("S1", "S_1", "S", 345, 267, -0.867, 178, 425, { p: 1, dx: 22, dy: -8 });
  const D2 = shiftThrough(D1, 345, 385, "D2", "D_2");
  const S2 = shiftThrough(S1, 345, 385, "S2", "S_2");
  const NM3 = [487, 385 - 0.867 * (487 - 345)];       // on S2
  const D3 = sl("D3", "D_3", "D", NM3[0], NM3[1], 0.8, 142, 372, { p: 2, dx: 24, dy: -4 });  // shorter, as on the slide

  const MS = vl("MS", "MS", "S", 320, 172, 492, { p: 1, dx: 0, dy: -8 });
  const MD1 = sl("MD1", "MD_1", "D", 320, 375, 0.815, 230, 477, { p: 2, dx: 22, dy: -6 });
  const MD2 = shiftThrough(MD1, 320, 262, "MD2", "MD_2");
  const MS1 = Object.assign({}, MS, { id: "MS1", label: "MS_1" });
  const R1_ON_MD2 = [xAtY(MD2, 375), 375];             // where MD2 meets the old r1
  const MS2 = shiftThrough(MS1, R1_ON_MD2[0], 375, "MS2", "MS_2");

  const FEa = vl("FE", "FE", "FE", 442, 172, 492, { p: 1, dx: 0, dy: -8 });
  const IS1a = sl("IS1", "IS_1", "IS", 442, 345, 0.648, 176, 408, { p: 2, dx: 30, dy: -4 });
  const LM1a = sl("LM1", "LM_1", "LM", 442, 345, -0.729, 208, 483, { p: 1, dx: 42, dy: 2 });
  const Ea = [372, 345 + 0.648 * (372 - 442)];         // on IS1
  const LM2a = shiftThrough(LM1a, Ea[0], Ea[1], "LM2", "LM_2");
  const LM3a = shiftThrough(LM2a, 442, 345, "LM3", "LM_3");

  // ---- Example 2 geometry ----
  const I = sl("I", "I", "D", 360, 357, 0.81, 195, 472, { p: 2, dx: 25, dy: -6 });
  const S1b = sl("S1", "S_1", "S", 360, 357, -0.933, 193, 485, { p: 1, dx: 22, dy: -10 });
  const S2b = shiftThrough(S1b, 260, 357 + 0.81 * (260 - 360), "S2", "S_2");

  const FEb = vl("FE", "FE", "FE", 296, 172, 492, { p: 1, dx: 0, dy: -8 });
  const LMb = sl("LM", "LM", "LM", 296, 352, -0.69, 195, 458, { p: 1, dx: 38, dy: -2 });
  const IS1b = sl("IS1", "IS_1", "IS", 296, 352, 0.648, 246, 478, { p: 2, dx: 18, dy: -12 });
  const Fb = [373, 352 - 0.69 * (373 - 296)];           // on LM
  const IS2b = shiftThrough(IS1b, Fb[0], Fb[1], "IS2", "IS_2");
  const LM1b = Object.assign({}, LMb, { id: "LM1", label: "LM_1" });
  const Gb = [296, Fb[1] + 0.648 * (296 - Fb[0])];      // IS2 meets FE
  const LM2b = shiftThrough(LM1b, Gb[0], Gb[1], "LM2", "LM_2");

  const MS1b = vl("MS1", "MS_1", "S", 383, 172, 492, { p: 1, dx: 0, dy: -8 });
  const MD1b = sl("MD1", "MD_1", "D", 383, 422, 0.79, 238, 483, { p: 2, dx: 20, dy: -10 });
  const MD2b = shiftThrough(MD1b, 278, 222, "MD2", "MD_2");
  const MS2b = shiftThrough(MS1b, 278, 222, "MS2", "MS_2");

  const YBAR_A = { t: "xtick", x: 442, label: "Ybar" };
  const YBAR_B = { t: "xtick", x: 296, label: "Ybar" };

  return [
    // ---------------------------------------------------------------- Intro
    {
      kind: "read", ex: "ECON 321 · Chapter 14", title: "How this works",
      html: `
        <p>You'll work through the two long examples from the end of Chapter 14:
        a shock to the <b>asset market</b> and a shock to the <b>goods market</b>.</p>
        <p>For each graph:</p>
        <ol class="steps">
          <li><b>Read the scenario.</b> The story so far is listed beside the graph.</li>
          <li><b>Pick the line that shifts.</b> A copy of that line appears on the graph.</li>
          <li><b>Drag the new line into place</b>, then click <b>Lock it in</b>.
          (Keyboard: click the line, then use the arrow keys.)</li>
          <li><b>Pick the new line's label</b> from the drop-down.</li>
        </ol>
        <p>A wrong answer gets a <b>Try again</b>, so keep going until you get it.
        At the end, enter your name and any comments and click <b>Submit</b>.</p>`
    },
    {
      kind: "read", ex: EX1, title: "Shocks affecting the asset market",
      html: `
        <p>Some shocks only affect the ${M("LM")} side: money demand or money supply shocks. Examples:</p>
        <ol>
          <li>The Fed controls the <b>money supply</b></li>
          <li>If <b>incomes</b> increase, money demand will increase</li>
          <li><b>Inflation expectations</b> affect money demand through nominal interest rates.
            Expect more inflation, demand less money and more ${M("NM")} assets</li>
          <li><b>Bond market collapse.</b> If ${M("NM")} assets are collapsing in value, ${M("r")} rises and money demand increases</li>
        </ol>
        <p>Let's look at an example of <b>when the asset market collapses</b>:</p>
        <ul class="chain">
          <li>Demand for ${M("NM")} assets (e.g. bonds) falls</li>
          <li>Prices of bonds fall</li>
          <li>Yields increase</li>
          <li>Demand for money increases</li>
          <li>${M("r")} increases</li>
          <li>${M("LM")} shifts up</li>
        </ul>`
    },

    // ------------------------------------------------------------ Example 1
    {
      kind: "graph", ex: EX1, title: "Pt 3: The bond market", story: "A", storyAt: [0, 1, 2],
      scenario: `<p>The asset market collapses. <b>Financial investors demand less of the asset and try to sell it.</b></p>
        <p>Show both changes in the bond market.</p>`,
      axes: BOND_AXES,
      lines: [D1, S1],
      base: [{ t: "eq", a: "D1", b: "S1", y: "MP_1", x: "NM_1" }],
      shifts: [
        {
          from: "D1", to: D2, mode: "dir",
          prompt: `Investors <b>demand less</b> of the asset. Which line shifts?`,
          hint: "Lower demand means buyers want fewer bonds at every price.",
          labels: ["S_2", "D_2", "MD_2", "D_1"]
        },
        {
          from: "S1", to: S2, mode: "dir",
          prompt: `Investors also <b>try to sell</b> the asset. Which line shifts?`,
          hint: "Trying to sell means more bonds are offered at every price.",
          labels: ["D_3", "S_1", "MS_2", "S_2"]
        }
      ],
      after: [
        { t: "eq", a: "D2", b: "S2", y: "MP_2" },
        { t: "arrow", from: [248, 212], to: [180, 212] },
        { t: "arrow", from: [417, 218], to: [485, 218] },
        { t: "arrow", from: [64, 290], to: [64, 355] }
      ],
      explain: `The price of the asset falls from ${M("MP_1")} to ${M("MP_2")}. (The shifts are drawn
        equal so quantity stays at ${M("NM_1")}; the price falls whatever their sizes.)
        Lower bond prices mean <b>higher yields</b>.`
    },
    {
      kind: "graph", ex: EX1, title: "Pt 4: The money market", story: "A", storyAt: [3, 4],
      scenario: `<p>With bonds losing value, people would rather hold money.
        <b>Money demand increases while the asset markets collapse.</b></p>`,
      axes: MONEY_AXES,
      lines: [MS, MD1],
      base: [{ t: "eq", a: "MS", b: "MD1", y: "r_1", x: "M_1/P" }],
      shifts: [{
        from: "MD1", to: MD2, mode: "dir",
        prompt: "Which line shifts?",
        hint: "Higher money demand means people want to hold more real money at every interest rate.",
        labels: ["MS_2", "MD_2", "D_2", "LM_2"]
      }],
      after: [
        { t: "eq", a: "MS", b: "MD2", y: "r_2" },
        { t: "arrow", from: [388, 400], to: [455, 400] },
        { t: "arrow", from: [72, 350], to: [72, 285] }
      ],
      explain: `With the money supply fixed at ${M("M_1/P")}, higher money demand raises the
        real interest rate from ${M("r_1")} to ${M("r_2")}.`
    },
    {
      kind: "graph", ex: EX1, title: "Pt 5: IS-LM", story: "A", storyAt: [5],
      scenario: `<p>The real interest rate that clears the money market is now higher at every level of
        output. Start from full employment at point ${M("F")}.</p>`,
      axes: ISLM_AXES,
      lines: [FEa, IS1a, LM1a],
      base: [
        { t: "eq", a: "IS1", b: "LM1", y: "r_1", dot: { name: "F", dx: 40, dy: 6 } },
        YBAR_A
      ],
      shifts: [{
        from: "LM1", to: LM2a, mode: "dir",
        prompt: "Which line shifts?",
        hint: "A higher interest rate at every level of output moves LM up (to the left).",
        labels: ["LM_2", "IS_2", "LM_1", "MS_2"]
      }],
      after: [
        { t: "eq", a: "IS1", b: "LM2", y: "r_2", x: "Y_2", dot: { name: "E", dx: -20, dy: -40 } },
        { t: "arrow", from: [482, 300], to: [482, 233] },
        { t: "arrow", from: [80, 357], to: [80, 290] },
        { t: "arrow", from: [450, 546], to: [385, 546] }
      ],
      explain: `The economy moves along ${M("IS_1")} from ${M("F")} to ${M("E")}: the real interest rate
        rises to ${M("r_2")} and output falls to ${M("Y_2")}, below ${M("Ybar")}.`
    },
    {
      kind: "question", ex: EX1, title: "Pt 6: The Fed's response", story: "A", storyAt: [],
      prompt: `<p>Output has fallen to ${M("Y_2")} and the real interest rate has risen to ${M("r_2")}.
        What should the Fed do?</p>`,
      options: [
        { html: "Sell bonds to pull reserves out of the banking system" },
        { html: `Target the same interest rate as before: buy bonds and increase bank reserves to bring ${M("r")} back to ${M("r_1")}`, correct: true },
        { html: "Raise the interest rate further to fight inflation" },
        { html: `Nothing. A shock in the asset market only moves the ${M("IS")} curve` }
      ],
      explain: `<p>Target the same interest rate as before:</p>
        <ul><li>Need to reduce ${M("r")} back to ${M("r_1")}</li>
        <li>The Fed will buy bonds and increase bank reserves</li>
        <li>Shifts the ${M("LM")} curve back</li></ul>`
    },
    {
      kind: "graph", ex: EX1, title: "Pt 7: The Fed buys bonds", story: "A", storyAt: [6],
      scenario: `<p><b>The Fed buys bonds, increasing demand and bond prices.</b></p>`,
      axes: BOND_AXES,
      lines: [D2, S2],
      base: [{ t: "eq", a: "D2", b: "S2", y: "MP_2", x: "NM_1" }],
      shifts: [{
        from: "D2", to: D3, mode: "dir",
        prompt: "Which line shifts?",
        hint: "The Fed is a new buyer, so more bonds are demanded at every price.",
        labels: ["S_3", "D_1", "D_3", "MD_3"]
      }],
      after: [
        { t: "eq", a: "D3", b: "S2", y: "MP_3", x: "NM_3" },
        { t: "arrow", from: [180, 212], to: [325, 212] },
        { t: "arrow", from: [64, 355], to: [64, 290] },
        { t: "arrow", from: [340, 540], to: [482, 540] }
      ],
      explain: `Bond prices rise to ${M("MP_3")} and the quantity of bonds rises to ${M("NM_3")}.
        Higher bond prices mean <b>lower yields</b>.`
    },
    {
      kind: "graph", ex: EX1, title: "Pt 8: Bank reserves increase", story: "A", storyAt: [7],
      scenario: `<p><b>Buying bonds simultaneously increases bank reserves.</b></p>
        <p>The Fed adds reserves until the real interest rate is back at its target, ${M("r_1")}
        (the gray dotted line). Place the new line exactly there.</p>`,
      axes: MONEY_AXES,
      lines: [MS1, MD2],
      base: [
        { t: "eq", a: "MS1", b: "MD2", y: "r_2", x: "M_1/P" },
        { t: "target", y: 375, label: "r_1" }
      ],
      shifts: [{
        from: "MS1", to: MS2, mode: "point", point: R1_ON_MD2, tol: 18,
        prompt: "Which line shifts?",
        hint: "More reserves means a larger real money supply.",
        pointHint: `Line it up so the new equilibrium is at the target rate ${M("r_1")}.`,
        labels: ["MS_2", "MD_3", "MS_1", "LM_2"]
      }],
      after: [
        { t: "eq", a: "MS2", b: "MD2", y: "r_3 = r_1", x: "M_2/P" },
        { t: "arrow", from: [338, 234], to: [405, 234] },
        { t: "arrow", from: [72, 300], to: [72, 350] }
      ],
      explain: `The money supply rises to ${M("M_2/P")} and the real interest rate falls back to
        ${M("r_3")}, the original ${M("r_1")}.`
    },
    {
      kind: "graph", ex: EX1, title: "Pt 9: LM shifts back", story: "A", storyAt: [8],
      scenario: `<p><b>The reduction in yields and rates shifts ${M("LM")} back down.</b></p>
        <p>Place it so the economy returns to full employment at point ${M("F")}.</p>`,
      axes: ISLM_AXES,
      lines: [FEa, IS1a, LM2a],
      base: [
        { t: "eq", a: "IS1", b: "LM2", y: "r_2", x: "Y_2", dot: { name: "E", dx: -20, dy: -40 } },
        { t: "eq", a: "IS1", b: "FE", dot: { name: "F", dx: 40, dy: 6 } },
        YBAR_A
      ],
      shifts: [{
        from: "LM2", to: LM3a, mode: "point", point: [442, 345], tol: 18,
        prompt: "Which line shifts?",
        hint: `Lower interest rates at every level of output move ${M("LM")} down (to the right).`,
        pointHint: `The new line should pass through ${M("F")}, where ${M("IS_1")} meets ${M("FE")}.`,
        labels: ["IS_2", "LM_1", "LM_3", "FE_2"]
      }],
      after: [
        { t: "eq", a: "LM3", b: "FE", y: "r_3" },
        { t: "arrow", from: [482, 233], to: [482, 300] },
        { t: "arrow", from: [80, 290], to: [80, 357] },
        { t: "arrow", from: [385, 546], to: [450, 546] }
      ],
      explain: `${M("LM_3")} passes through ${M("F")}: the real interest rate falls to ${M("r_3")} and
        output returns to ${M("Ybar")}. By holding its interest rate target, the Fed offset the asset market shock.`
    },

    // ------------------------------------------------------------ Example 2
    {
      kind: "read", ex: EX2, title: "Shocks affecting the goods market",
      html: `
        <p>The classic examples are of <b>a demand shock</b>. Let's look at <b>a positive demand shock</b>.</p>
        <ul>
          <li>Short-run wealth effects come from asset market bubbles
            (a housing market bubble or stock market bubble)</li>
        </ul>
        <ul class="chain">
          <li>Wealth increases, people save less</li>
          <li>Interest rates increase</li>
          <li>Shifts ${M("IS")} up</li>
          <li>Output rises above its long-run level and inflation occurs</li>
        </ul>`
    },
    {
      kind: "graph", ex: EX2, title: "Pt 2: Saving and investment", story: "B", storyAt: [0, 1],
      scenario: `<p>A housing or stock market bubble raises household wealth.
        <b>People save less (spend more) because their wealth increased.</b></p>`,
      axes: SI_AXES,
      lines: [S1b, I],
      base: [{ t: "eq", a: "S1", b: "I", y: "r_1", x: "S_1^d = I_1^d" }],
      shifts: [{
        from: "S1", to: S2b, mode: "dir",
        prompt: "Which line shifts?",
        hint: "Saving less means less desired saving at every interest rate.",
        labels: ["I_2", "S_2", "IS_2", "S_1"]
      }],
      after: [
        { t: "eq", a: "S2", b: "I", y: "r_2", x: "S_2^d = I_2^d" },
        { t: "arrow", from: [447, 231], to: [355, 231] },
        { t: "arrow", from: [75, 357], to: [75, 266] }
      ],
      explain: `Desired saving falls, so the real interest rate rises from ${M("r_1")} to ${M("r_2")}
        and desired saving and investment fall to ${M("S_2^d = I_2^d")}.`
    },
    {
      kind: "graph", ex: EX2, title: "Pt 3: IS-LM", story: "B", storyAt: [2, 3],
      scenario: `<p><b>The ${M("IS")} shifts up as people spend more and save less.</b>
        Start from full employment at point ${M("E")}.</p>`,
      axes: ISLM_AXES,
      lines: [FEb, IS1b, LMb],
      base: [
        { t: "eq", a: "IS1", b: "LM", y: "r_1", dot: { name: "E", dx: 6, dy: -14 } },
        YBAR_B
      ],
      shifts: [{
        from: "IS1", to: IS2b, mode: "dir",
        prompt: "Which line shifts?",
        hint: `Less saving raises the interest rate at every level of output, so ${M("IS")} moves up (to the right).`,
        labels: ["LM_2", "IS_1", "FE_2", "IS_2"]
      }],
      after: [
        { t: "eq", a: "IS2", b: "LM", y: "r_2", x: "Y_2", dot: { name: "F", dx: -4, dy: -16 } },
        { t: "arrow", from: [215, 280], to: [215, 212] },
        { t: "arrow", from: [78, 357], to: [78, 292] },
        { t: "arrow", from: [305, 540], to: [372, 540] }
      ],
      explain: `The new equilibrium ${M("F")} has a higher real interest rate ${M("r_2")} and output
        ${M("Y_2")} above its natural level ${M("Ybar")}, so inflation follows.`
    },
    {
      kind: "question", ex: EX2, title: "Pt 4: The Fed's choice", story: "B", storyAt: [],
      prompt: `<p>Incomes are now above their natural level of ${M("Ybar")}. This has also led to an
        increase in the demand for money. Which is the better choice for the Fed?</p>`,
      options: [
        { html: "Increase money supply to meet their original interest rate target" },
        { html: `Decrease money supply to fight inflation and bring ${M("Y")} back to ${M("Ybar")}`, correct: true }
      ],
      explain: `<p>Decreasing the money supply is the better choice: holding the interest rate at
        ${M("r_1")} would add more money to an economy that is already above ${M("Ybar")}.</p>`
    },
    {
      kind: "graph", ex: EX2, title: "Pt 5: The money market", story: "B", storyAt: [4],
      scenario: `<p><b>Money demand has increased but the Fed decreases the supply.</b></p>
        <p>Show both changes.</p>`,
      axes: MONEY_AXES,
      lines: [MS1b, MD1b],
      base: [{ t: "eq", a: "MS1", b: "MD1", y: "r_1", x: "M_1/P" }],
      shifts: [
        {
          from: "MD1", to: MD2b, mode: "dir",
          prompt: "Higher incomes raise money demand. Which line shifts?",
          hint: "People want to hold more real money at every interest rate.",
          labels: ["MD_2", "MS_2", "D_2", "MD_1"]
        },
        {
          from: "MS1", to: MS2b, mode: "dir",
          prompt: "The Fed <b>decreases the money supply</b>. Which line shifts?",
          hint: "A smaller money supply means less real money available.",
          labels: ["MD_3", "LM_2", "MS_2", "S_2"]
        }
      ],
      after: [
        { t: "eq", a: "MS2", b: "MD2", y: "r_2", x: "M_2/P" },
        { t: "arrow", from: [365, 211], to: [298, 211] },
        { t: "arrow", from: [420, 415], to: [488, 415] },
        { t: "arrow", from: [82, 360], to: [82, 250] }
      ],
      explain: `Both changes push the real interest rate up, from ${M("r_1")} to ${M("r_2")}.`
    },
    {
      kind: "graph", ex: EX2, title: "Pt 6: LM shifts up", story: "B", storyAt: [5],
      scenario: `<p><b>The ${M("LM")} shifts up as the Fed increases rates to stabilize ${M("Y")}.</b></p>
        <p>Place it so output returns to its natural level, ${M("Ybar")}.</p>`,
      axes: ISLM_AXES,
      lines: [FEb, IS1b, IS2b, LM1b],
      base: [
        { t: "eq", a: "IS1", b: "LM1", y: "r_1", dot: { name: "E", dx: 6, dy: -14 } },
        { t: "eq", a: "IS2", b: "LM1", y: "r_2", x: "Y_2", dot: { name: "F", dx: -4, dy: -16 } },
        YBAR_B
      ],
      shifts: [{
        from: "LM1", to: LM2b, mode: "point", point: Gb, tol: 18,
        prompt: "Which line shifts?",
        hint: `Higher interest rates at every level of output move ${M("LM")} up (to the left).`,
        pointHint: `Output is back at ${M("Ybar")} where ${M("IS_2")} meets ${M("FE")}. The new line should pass through that point.`,
        labels: ["IS_3", "LM_2", "LM_1", "MS_2"]
      }],
      after: [
        { t: "eq", a: "IS2", b: "LM2", y: "r_3", dot: { name: "G", dx: 18, dy: -18 } },
        { t: "arrow", from: [458, 250], to: [458, 184] },
        { t: "arrow", from: [78, 300], to: [78, 245] },
        { t: "arrow", from: [372, 540], to: [305, 540] }
      ],
      explain: `At ${M("G")} output is back at ${M("Ybar")} with a higher real interest rate ${M("r_3")}.
        By raising rates, the Fed offset the demand shock and kept inflation in check.`
    },

    // ---------------------------------------------------------------- Submit
    { kind: "submit", ex: "ECON 321 · Chapter 14", title: "Finish and submit" }
  ];
}

// The story each example follows (the chain on slides 53, 57, 61 and 64).
// Graph and question stages highlight the links they cover with `storyAt`.
const STORIES = {
  A: [
    `Demand for ${M("NM")} assets (bonds) falls`,
    "Prices of bonds fall",
    "Yields increase",
    "Demand for money increases",
    `${M("r")} increases`,
    `${M("LM")} shifts up`,
    "The Fed buys bonds; bond prices rise",
    `Bank reserves increase; ${M("r")} falls back to ${M("r_1")}`,
    `${M("LM")} shifts back down`
  ],
  B: [
    "Wealth increases, people save less",
    "Interest rates increase",
    `${M("IS")} shifts up`,
    `Output rises above ${M("Ybar")} and inflation occurs`,
    "Money demand rises; the Fed decreases the money supply",
    `${M("LM")} shifts up; ${M("Y")} returns to ${M("Ybar")}`
  ]
};
