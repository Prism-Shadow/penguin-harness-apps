/**
 * Given a sample, switching the plate layout must yield different editable SVGs in either language.
 * Given unevenly spaced numeric x values, the curve must preserve both coordinate scales.
 * Given category labels, retain their order, including quoted CSV punctuation.
 * Given signed or zero observations, bars must share one zero origin, even in a horizontal layout.
 * Given bad or incomplete input, refuse to invent values or draw a partial diagram.
 * Given untrusted text and long labels, keep text inert and report lost content.
 * Given a dense series, retain all observations even when tick labels have to be thinned.
 */
import { expect, it } from "vitest";
import {
  renderFigure,
  sampleFigure,
} from "../workbenches/paperdraw/ui/figures.js";

it.each(["line", "bar", "flow"])(
  "produces three printable, editable %s layouts in both languages",
  (kind) => {
    for (const lang of ["en", "zh"]) {
      const sample = sampleFigure(kind, lang);
      const plates = new Set();
      for (const variant of [0, 1, 2]) {
        const { svg, width, height, warnings } = renderFigure(
          { ...sample, variant },
          lang,
        );
        expect(warnings).toEqual([]);
        expect(svg).toContain(`viewBox="0 0 ${width} ${height}"`);
        expect(svg).toContain("<text ");
        expect(svg).not.toMatch(/<image|<foreignObject|NaN|Infinity/);
        if (lang === "zh") expect(svg).toMatch(/\p{Script=Han}/u);
        plates.add(svg);
      }
      expect(plates.size).toBe(3);
    }
  },
);

function curve(svg) {
  // A direct label replaces the legend, leaving just the measured polyline.
  return svg
    .match(/<polyline points="([^"]+)"/)[1]
    .split(" ")
    .map((p) => p.split(",").map(Number));
}
function line(source) {
  return renderFigure({ ...sampleFigure("line"), variant: 2, source });
}

it("scales unequal x intervals and decimal y values proportionally", () => {
  const { svg } = line("Time,Mean\n10,3e-2\n0,0\n2,0.01");
  const [[x0, y0], [x1, y1], [x2, y2]] = curve(svg);
  expect((x2 - x0) / (x1 - x0)).toBeCloseTo(5);
  expect((y0 - y2) / (y0 - y1)).toBeCloseTo(3);
  expect(x0).toBeLessThan(x2);
  expect(y2).toBeLessThan(y0);
});

it("retains category order and quoted fields with commas and escaped quotes", () => {
  const { svg } = line('Group,"Mean ""A"""\r\n"B, C",1\r\nA,2\r\nZ,3');
  expect(svg).toContain('Mean "A"');
  expect(svg.indexOf(">B, C<")).toBeLessThan(svg.indexOf(">A<"));
  const [[x], [middle], [last]] = curve(svg);
  expect(middle - x).toBeCloseTo(last - middle);
});

it.each([0, 2])("anchors signed bars at zero in layout %i", (variant) => {
  const { svg } = renderFigure({
    ...sampleFigure("bar"),
    variant,
    source: "Case,Change\nA,-2\nB,0\nC,4",
  });
  const [neg, zero, pos] = Array.from(svg.matchAll(/<rect [^>]+>/g), ([tag]) =>
    Object.fromEntries(
      Array.from(
        tag.matchAll(/(x|y|width|height)="([\d.]+)"/g),
        ([, key, v]) => [key, Number(v)],
      ),
    ),
  ).slice(-3);
  if (variant === 2) {
    expect(zero.width).toBe(0);
    expect(neg.x + neg.width).toBeCloseTo(pos.x);
    expect(pos.width).toBeCloseTo(neg.width * 2);
  } else {
    expect(zero.height).toBe(0);
    expect(pos.y + pos.height).toBeCloseTo(neg.y);
    expect(pos.height).toBeCloseTo(neg.height * 2);
  }
});

it("refuses blanks, malformed rows, non-finite values and repeated or indistinguishable coordinates", () => {
  for (const source of [
    "",
    "x,A\n1,4",
    "x,A\n1,\n2,3",
    "x,A\n1,2\n2,4,",
    'x,A\n"a,2\nb,3',
    "x,A\n1,0xff\n2,3",
    "x,A\n1,3e999\n2,8",
    "x,A\n1,0\n1.0,1",
    "x,A,A\n1,2,3\n2,3,4",
    "x,A\n1,9999999999999\n2,10000000000000",
  ])
    expect(() => line(source)).toThrow();
});

it("rejects a flow with a missing stage or more than one caption per step", () => {
  for (const source of ["A", "A\n| title", "A\nB|C|D"])
    expect(() => renderFigure({ kind: "flow", source })).toThrow();
});

it("renders markup as inert text and refuses forbidden XML controls", () => {
  const { svg } = renderFigure({ kind: "flow", source: "A & B\n<script>" });
  expect(svg).toContain("A &amp; B");
  expect(svg).toContain("&lt;script&gt;");
  expect(svg).not.toContain("<script>");
  expect(() => line("x,A\n1,2\n\u0000,3")).toThrow();
  expect(() =>
    renderFigure({ ...sampleFigure("bar"), font: 'sans" onload="bad()' }),
  ).toThrow();
});

it("flags clipped labels and retains every point of a dense series", () => {
  const source =
    "x,M\n" + Array.from({ length: 100 }, (_, i) => `${i},3`).join("\n");
  const { svg, warnings } = line(source);
  expect(warnings.length).toBeGreaterThan(0);
  expect(curve(svg)).toHaveLength(100);
  expect(svg).not.toMatch(/NaN|Infinity/);
  const flow = renderFigure({
    kind: "flow",
    source: "A\nB | " + "long ".repeat(100),
  });
  expect(flow.warnings.length).toBeGreaterThan(0);
  expect(flow.svg).toContain("…");
});
