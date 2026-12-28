# Electronics Quick Reference Tool

A clean, minimalist browser utility designed for Electronics & Instrumentation students and hardware learners. Zero dependencies, instant client-side calculations, and responsive editorial UI.

**Live Demo:** [https://nadinerevr.github.io/electronics-quick-reference/](https://nadinerevr.github.io/electronics-quick-reference/)

## Tools Included
1. **Ohm’s Law & Power Solver:** Enter any 2 quantities ($V$, $I$, $R$, $P$) with automatic unit scaling (`mA/A`, `Ω/kΩ/MΩ`, `mW/W`) to solve the remaining circuit parameters.
2. **4-Band Resistor Color-Code Decoder:** Interactive IEC 60062 band selectors with a live SVG axial resistor preview, nominal resistance, and min/max tolerance bounds.
3. **RC Time-Constant & Cutoff Frequency Calculator:** Computes $\tau = RC$, full charge time ($5\tau$), $-3\text{ dB}$ cutoff frequency ($f_c = \frac{1}{2\pi RC}$), and angular frequency ($\omega_0$) alongside a visual charging curve.

## Tech Stack
- Semantic HTML5 + Inline SVG
- Modern CSS3 (Grid, Flexbox, Custom Properties, Light/Dark Mode)
- Vanilla JavaScript (ES6+)
