import { t, lang } from "./words.js";
import { readFigure } from "./svg.js";

const blue = "#2460a7",
  orange = "#ce6429",
  teal = "#11857f";
function paper(body, width = 228, height = 104) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    " " +
    height +
    '">' +
    body +
    "</svg>"
  );
}
function tiles(x, y, size, colors) {
  return colors
    .map(
      (color, i) =>
        '<rect x="' +
        (x + (i % 3) * size) +
        '" y="' +
        (y + Math.floor(i / 3) * size) +
        '" width="' +
        (size - 1) +
        '" height="' +
        (size - 1) +
        '" rx="1.3" fill="' +
        color +
        '"/>',
    )
    .join("");
}
const method = paper(
  tiles(16, 36, 12, [
    "#c1daff",
    "#6e9fe4",
    "#396bbd",
    "#8dbdff",
    "#507ccc",
    "#acc7f5",
    "#5485d5",
    "#bed4f8",
    "#89aff5",
  ]) +
    '<path d="M57 53H78m-5-4 5 4-5 4m59-4h20m-5-4 5 4-5 4M171 53h17m-5-4 5 4-5 4M66 53V16h96v12m-4-4 4 4 4-4" fill="none" stroke="#687a92" stroke-width="1.6"/>' +
    '<g stroke="#3670b8" stroke-width="1.3" stroke-linejoin="round"><path fill="#dbeafa" d="M84 41l24-15 24 15-24 15z"/><path fill="#b4d5fc" d="M84 41v14l24 15 24-15V41l-24 15z"/><path fill="#7faeeb" d="M84 55v14l24 15 24-15V55l-24 15z"/><path d="M108 56v28M92 36l24 15m-16-20 24 15m0-10-24 15m16-20L92 46" fill="none"/></g>' +
    ["#87d5c8", "#3aaba1", "#9fdfd3", teal]
      .map(
        (c, i) =>
          '<rect x="157" y="' +
          (33 + 11 * i) +
          '" width="13" height="9" rx="2" fill="' +
          c +
          '"/>',
      )
      .join("") +
    '<path stroke="#9eabbd" stroke-width="1.3" d="M193 32v43"/><path stroke="#b7c7de" stroke-width="6" d="M196 37h6m-6 22h10m-10 11h4"/><path stroke="' +
    orange +
    '" stroke-width="6" d="M196 48h18"/>',
);
function curve(column, color) {
  const points = t.exampleData
    .split("\n")
    .slice(1)
    .map((line) => {
      const row = line.split(",");
      return [
        26 + 2 * (Number(row[0]) - 10),
        82 - 2.2 * (Number(row[column]) - 60),
      ];
    });
  const marks = points
    .map(([x, y]) =>
      column === 1
        ? '<rect x="' +
          (x - 2.6) +
          '" y="' +
          (y - 2.6) +
          '" width="5.2" height="5.2"/>'
        : '<circle cx="' + x + '" cy="' + y + '" r="3.2"/>',
    )
    .join("");
  return (
    '<g fill="' +
    color +
    '"><polyline fill="none" stroke="' +
    color +
    '" stroke-width="2.4" ' +
    (column === 1 ? 'stroke-dasharray="5 3"' : "") +
    ' points="' +
    points.join(" ") +
    '"/>' +
    marks +
    "</g>"
  );
}
const results = paper(
  '<path stroke="#dce3ed" d="M20 16h193M20 38h193M20 60h193"/><path fill="none" stroke="#748198" d="M20 12v74h194M26 86v3m30-3v3m30-3v3m30-3v3m30-3v3m30-3v3m30-3v3"/>' +
    curve(1, orange) +
    curve(2, blue),
);
const polish = paper(
  '<g fill="#eaedf1" stroke="#99a5b5"><rect x="23" y="16" width="43" height="17"/><rect x="123" y="16" width="46" height="17"/><rect x="179" y="16" width="26" height="17"/></g><path stroke="#99a5b5" d="M66 24h57m46 0h10M33 22h22m-22 5h13m87-5h26m-26 5h14m39-3h13"/><path stroke="#cdd5df" stroke-dasharray="3 4" d="M18 47h192"/><g stroke-width="1.4"><rect x="18" y="63" width="44" height="26" rx="5" fill="#dbeafe" stroke="#5788ca"/><rect x="92" y="63" width="44" height="26" rx="5" fill="#cbf1ea" stroke="#329d8d"/><rect x="166" y="63" width="44" height="26" rx="5" fill="#ffe6d5" stroke="#dc8950"/><path stroke="#52647a" fill="none" d="M65 76h23m-5-4 5 4-5 4m56-4h23m-5-4 5 4-5 4"/></g><path stroke="' +
    blue +
    '" stroke-width="2" d="M29 73h22m-22 6h15"/><path stroke="' +
    teal +
    '" stroke-width="2" d="M103 73h22m-22 6h15"/><path stroke="' +
    orange +
    '" stroke-width="2" d="M177 73h22m-22 6h15"/>',
);

export const illustrations = [method, results, polish];
export function exampleFiles(index) {
  if (index === 1) return [{ name: "example.csv", text: t.exampleData }];
  if (index !== 2) return [];
  const labels = t.exampleStages
    .map(
      (label, i) =>
        '<text x="' + [100, 498, 682][i] + '" y="88">' + label + "</text>",
    )
    .join("");
  const svg = paper(
    '<rect width="780" height="160" fill="white"/><g stroke="#6a7584" stroke-width="2" fill="#e5e9ee"><rect x="30" y="52" width="140" height="56"/><rect x="418" y="52" width="160" height="56"/><rect x="602" y="52" width="160" height="56"/><path d="M170 80H415m-9-6 9 6-9 6M578 80h22m-8-6 8 6-8 6" fill="none"/></g><g text-anchor="middle" font-family="sans-serif" font-size="24">' +
      labels +
      "</g>",
    780,
    160,
  );
  return [{ name: "example.svg", figure: readFigure(svg, lang) }];
}
