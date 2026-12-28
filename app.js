(() => {
  const THEME_KEY = "nr-theme";
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }
  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  });

  // Tab switching
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach((p) => {
        p.hidden = p.id !== `panel-${target}`;
      });
    });
  });

  // Engineering unit formatter
  const fmtEng = (val, unit) => {
    if (!Number.isFinite(val)) return "—";
    const abs = Math.abs(val);
    if (abs === 0) return `0 ${unit}`;
    if (abs >= 1e6) return `${(val / 1e6).toPrecision(3).replace(/\.0+$/, "")} M${unit}`;
    if (abs >= 1e3) return `${(val / 1e3).toPrecision(3).replace(/\.0+$/, "")} k${unit}`;
    if (abs >= 1) return `${val.toPrecision(3).replace(/\.0+$/, "")} ${unit}`;
    if (abs >= 1e-3) return `${(val * 1e3).toPrecision(3).replace(/\.0+$/, "")} m${unit}`;
    if (abs >= 1e-6) return `${(val * 1e6).toPrecision(3).replace(/\.0+$/, "")} µ${unit}`;
    if (abs >= 1e-9) return `${(val * 1e9).toPrecision(3).replace(/\.0+$/, "")} n${unit}`;
    return `${(val * 1e12).toPrecision(3).replace(/\.0+$/, "")} p${unit}`;
  };

  // --- 1. OHM'S LAW SOLVER ---
  const ohmForm = document.getElementById("ohm-form");
  const ohmMsg = document.getElementById("ohm-msg");
  const ohmFormula = document.getElementById("ohm-formula");

  const solveOhm = () => {
    const rawV = document.getElementById("ohm-v").value.trim();
    const rawI = document.getElementById("ohm-i").value.trim();
    const rawR = document.getElementById("ohm-r").value.trim();
    const rawP = document.getElementById("ohm-p").value.trim();

    let V = rawV !== "" ? Number(rawV) : null;
    let I = rawI !== "" ? Number(rawI) * Number(document.getElementById("ohm-i-unit").value) : null;
    let R = rawR !== "" ? Number(rawR) * Number(document.getElementById("ohm-r-unit").value) : null;
    let P = rawP !== "" ? Number(rawP) * Number(document.getElementById("ohm-p-unit").value) : null;

    const given = [V, I, R, P].filter((x) => x !== null && Number.isFinite(x) && x > 0).length;
    if (given !== 2) {
      ohmMsg.textContent = "Please enter exactly 2 positive values.";
      return;
    }

    let formulaText = "";
    if (V !== null && R !== null) {
      I = V / R;
      P = (V * V) / R;
      formulaText = "Used I = V / R and P = V² / R.";
    } else if (V !== null && I !== null) {
      R = V / I;
      P = V * I;
      formulaText = "Used R = V / I and P = V · I.";
    } else if (I !== null && R !== null) {
      V = I * R;
      P = I * I * R;
      formulaText = "Used V = I · R and P = I² · R.";
    } else if (P !== null && V !== null) {
      I = P / V;
      R = (V * V) / P;
      formulaText = "Used I = P / V and R = V² / P.";
    } else if (P !== null && I !== null) {
      V = P / I;
      R = P / (I * I);
      formulaText = "Used V = P / I and R = P / I².";
    } else if (P !== null && R !== null) {
      V = Math.sqrt(P * R);
      I = Math.sqrt(P / R);
      formulaText = "Used V = √(P · R) and I = √(P / R).";
    }

    ohmMsg.textContent = "Solved successfully.";
    document.getElementById("res-v").textContent = fmtEng(V, "V");
    document.getElementById("res-i").textContent = fmtEng(I, "A");
    document.getElementById("res-r").textContent = fmtEng(R, "Ω");
    document.getElementById("res-p").textContent = fmtEng(P, "W");
    ohmFormula.textContent = formulaText;
  };

  ohmForm.addEventListener("submit", (e) => {
    e.preventDefault();
    solveOhm();
  });

  document.getElementById("ohm-clear").addEventListener("click", () => {
    ["ohm-v", "ohm-i", "ohm-r", "ohm-p"].forEach((id) => (document.getElementById(id).value = ""));
    ["res-v", "res-i", "res-r", "res-p"].forEach((id) => (document.getElementById(id).textContent = "—"));
    ohmMsg.textContent = "";
    ohmFormula.textContent = "Enter any two values to see the applied equations.";
  });

  solveOhm();

  // --- 2. 4-BAND RESISTOR DECODER ---
  const DIGIT_COLORS = [
    { name: "Black (0)", val: 0, hex: "#18181b" },
    { name: "Brown (1)", val: 1, hex: "#78350f" },
    { name: "Red (2)", val: 2, hex: "#dc2626" },
    { name: "Orange (3)", val: 3, hex: "#ea580c" },
    { name: "Yellow (4)", val: 4, hex: "#eab308" },
    { name: "Green (5)", val: 5, hex: "#16a34a" },
    { name: "Blue (6)", val: 6, hex: "#2563eb" },
    { name: "Violet (7)", val: 7, hex: "#7c3aed" },
    { name: "Grey (8)", val: 8, hex: "#6b7280" },
    { name: "White (9)", val: 9, hex: "#f8fafc" }
  ];

  const MULT_COLORS = [
    { name: "Black (×1 Ω)", mult: 1, hex: "#18181b" },
    { name: "Brown (×10 Ω)", mult: 10, hex: "#78350f" },
    { name: "Red (×100 Ω)", mult: 100, hex: "#dc2626" },
    { name: "Orange (×1 kΩ)", mult: 1e3, hex: "#ea580c" },
    { name: "Yellow (×10 kΩ)", mult: 1e4, hex: "#eab308" },
    { name: "Green (×100 kΩ)", mult: 1e5, hex: "#16a34a" },
    { name: "Blue (×1 MΩ)", mult: 1e6, hex: "#2563eb" },
    { name: "Gold (×0.1 Ω)", mult: 0.1, hex: "#ca8a04" },
    { name: "Silver (×0.01 Ω)", mult: 0.01, hex: "#94a3b8" }
  ];

  const TOL_COLORS = [
    { name: "Brown (±1%)", tol: 0.01, label: "±1%", hex: "#78350f" },
    { name: "Red (±2%)", tol: 0.02, label: "±2%", hex: "#dc2626" },
    { name: "Gold (±5%)", tol: 0.05, label: "±5%", hex: "#ca8a04" },
    { name: "Silver (±10%)", tol: 0.1, label: "±10%", hex: "#94a3b8" }
  ];

  const b1 = document.getElementById("band-1");
  const b2 = document.getElementById("band-2");
  const b3 = document.getElementById("band-3");
  const b4 = document.getElementById("band-4");

  const populate = (sel, items, defIdx) => {
    sel.innerHTML = items.map((it, i) => `<option value="${i}">${it.name}</option>`).join("");
    sel.selectedIndex = defIdx;
  };

  populate(b1, DIGIT_COLORS.slice(1), 3); // Yellow (4)
  populate(b2, DIGIT_COLORS, 7);          // Violet (7)
  populate(b3, MULT_COLORS, 2);           // Red (×100) -> 4.7 kΩ
  populate(b4, TOL_COLORS, 2);            // Gold (±5%)

  const updateResistor = () => {
    const c1 = DIGIT_COLORS.slice(1)[b1.selectedIndex];
    const c2 = DIGIT_COLORS[b2.selectedIndex];
    const c3 = MULT_COLORS[b3.selectedIndex];
    const c4 = TOL_COLORS[b4.selectedIndex];

    document.getElementById("svg-b1").setAttribute("fill", c1.hex);
    document.getElementById("svg-b2").setAttribute("fill", c2.hex);
    document.getElementById("svg-b3").setAttribute("fill", c3.hex);
    document.getElementById("svg-b4").setAttribute("fill", c4.hex);

    const ohms = (c1.val * 10 + c2.val) * c3.mult;
    const min = ohms * (1 - c4.tol);
    const max = ohms * (1 + c4.tol);

    document.getElementById("resistor-nominal").textContent = `${fmtEng(ohms, "Ω")} ${c4.label}`;
    document.getElementById("resistor-min").textContent = fmtEng(min, "Ω");
    document.getElementById("resistor-max").textContent = fmtEng(max, "Ω");
  };

  [b1, b2, b3, b4].forEach((sel) => sel.addEventListener("change", updateResistor));
  updateResistor();

  // --- 3. RC CIRCUIT CALCULATOR ---
  const updateRC = () => {
    const r = Number(document.getElementById("rc-r").value) * Number(document.getElementById("rc-r-unit").value);
    const c = Number(document.getElementById("rc-c").value) * Number(document.getElementById("rc-c-unit").value);
    if (!Number.isFinite(r) || !Number.isFinite(c) || r <= 0 || c <= 0) {
      ["rc-tau", "rc-5tau", "rc-fc", "rc-omega"].forEach((id) => (document.getElementById(id).textContent = "—"));
      return;
    }
    const tau = r * c;
    const fc = 1 / (2 * Math.PI * tau);
    const omega = 1 / tau;

    document.getElementById("rc-tau").textContent = fmtEng(tau, "s");
    document.getElementById("rc-5tau").textContent = fmtEng(5 * tau, "s");
    document.getElementById("rc-fc").textContent = fmtEng(fc, "Hz");
    document.getElementById("rc-omega").textContent = fmtEng(omega, "rad/s");
  };

  ["rc-r", "rc-r-unit", "rc-c", "rc-c-unit"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateRC);
    document.getElementById(id).addEventListener("change", updateRC);
  });
  updateRC();
})();
