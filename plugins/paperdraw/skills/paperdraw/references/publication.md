# Drawing and checking at publication size

## Size the artwork

Follow the venue's specifications. In a disposable copy of a LaTeX project, measure the space inside the intended float. A normal `figure` uses the current column. A `figure*` in a two-column paper can use the full text width. Measure inside the subfigure instead if it owns the graphic.

```tex
\typeout{PAPERDRAW-WIDTH=\the\linewidth}
```

Read the value from the build log. For a printed width of `W` TeX points, use `W / 72.27` inches, or `W * 72 / 72.27` PDF points. For an SVG with a viewBox width of `V`, a text size of `s` user units prints at `s * width_in_pdf_points / V` points if there are no extra transforms. Check strokes by the same rule.

For example, a 240 TeX point column is about 84.35 mm. With a 960-unit viewBox, a 33-unit label prints at about 8.2 points and a 2-unit rule at about 0.5 points. PaperDraw flags text below 7 points and strokes below 0.4 points for inspection. Treat those as starting checks and follow the venue's minimums. Reflow crowded content before reducing type.

## Build the figure

For a data plot, keep the data-loading and plotting code together. Record the column mappings, order, filters and units. Generate the PDF and preview from the same run. With Matplotlib, set the figure size in inches, choose an embeddable font and use `pdf.fonttype = 42` when supported. Check the exported bounds because tight cropping may change the effective width.

For an editable SVG, one local route uses librsvg's `rsvg-convert`. These example commands assume the measured width above and a fresh output directory with `method.svg` already in it. Replace the width and names for the actual figure.

```sh
rsvg-convert --format=pdf --width=84.35mm --keep-aspect-ratio --output=method.pdf method.svg
pdfinfo method.pdf
pdffonts method.pdf
pdftoppm -singlefile -png -r 300 method.pdf method-preview
```

The last three commands use Poppler. Check for one page of the expected size and an embedded font for each live face. Investigate missing faces, substituted glyphs and Type 3 fonts if the venue rejects them. An empty font list alone proves nothing about the quality of outlined or rasterized text. Inspect the actual PDF preview at column size and enlarged. Verify accents, minus signs, superscripts and line endings. For raster content, compare the source pixel width divided by the printed width in inches with the venue's required resolution. Upscaling cannot recover missing detail.

If these tools are unavailable, use the project's existing vector exporter and PDF viewer. Keep an editable SVG and report what remains unchecked if no PDF tool is available.

## Place and verify

When installing in LaTeX, use the project's graphics conventions and keep existing labels and references. With `graphicx` available, this example places the PDF relative to the manuscript's build directory.

```tex
\begin{figure}[t]
  \centering
  \includegraphics[width=\linewidth]{figures/method.pdf}
  \caption{The encoder maps an input sequence to its embedding.}
  \label{fig:method}
\end{figure}
```

Replace the example caption and label. Give the takeaway and any decoding key the reader needs, such as the meaning of an interval or the sample unit. Keep the caption outside the image. Compile with the project's normal command in a copy, check new warnings and inspect the whole page next to neighboring figures. Verify that references resolve and that columns, caption and surrounding floats still fit. Deliver the exact rebuild command, source paths and page preview.
