import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { money } from "./model";
export async function paper(
  title: string,
  firm: string,
  lines: string[],
  logo = "",
  qr = "",
  size = "A4",
) {
  const doc = await PDFDocument.create(),
    font = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const [w, h] =
    size === "card" ? [242, 156] : size === "stand" ? [420, 595] : [595, 842];
  const pad = w < 300 ? 12 : 36,
    blue = rgb(0.04, 0.31, 0.63),
    ink = rgb(0.06, 0.14, 0.24);
  const clean = (s: string) =>
    Array.from(s)
      .map((c) =>
        font.getCharacterSet().includes(c.codePointAt(0)!) ? c : "?",
      )
      .join("");
  let page = doc.addPage([w, h]),
    y = h - pad;
  function line(s: string, n = 11, b = false) {
    const f = b ? bold : font;
    let row = "";
    function draw() {
      if (y < pad + n) {
        page = doc.addPage([w, h]);
        y = h - pad;
      }
      page.drawText(row, {
        x: pad,
        y: y - n,
        size: n,
        font: f,
        color: b ? blue : ink,
      });
      y -= n * 1.52;
      row = "";
    }
    for (const ch of clean(s)) {
      if (ch === "\n") {
        draw();
        continue;
      }
      if (f.widthOfTextAtSize(row + ch, n) > w - 2 * pad) {
        const at = row.lastIndexOf(" ");
        if (at > 0) {
          const tail = row.slice(at + 1);
          row = row.slice(0, at);
          draw();
          row = tail;
        } else draw();
      }
      row += ch;
    }
    draw();
  }
  page.drawRectangle({ x: 0, y: h - 5, width: w, height: 5, color: blue });
  if (logo && w > 300) {
    const img = await doc.embedJpg(logo),
      d = img.scaleToFit(140, 46);
    page.drawImage(img, { x: pad, y: y - d.height, ...d });
    y -= d.height + 10;
  }
  line(firm, w < 300 ? 8 : 13, true);
  line(title, w < 300 ? 11 : 21, true);
  if (w >= 300) y -= 14;
  for (const s of lines)
    line(
      s,
      w < 300 ? 8 : 11,
      s.startsWith("Summe") ||
        s.startsWith("Provision") ||
        s.startsWith("TD Fahrzeug"),
    );
  if (qr) {
    const img = await doc.embedPng(qr),
      n = Math.min(w < 300 ? 72 : 200, y - pad);
    if (n < 48) throw Error();
    page.drawImage(img, { x: (w - n) / 2, y: y - n, width: n, height: n });
  }
  return await doc.save();
}
export function summary(
  month: string,
  jobs: { id: string; cents: number; travel: number; fee: number }[],
) {
  return [
    "Abrechnungsmonat " + month,
    "Abgeschlossene und bezahlte Vermittlungen · je 20 % auf die Leistung",
    "",
    ...jobs.map(
      (j) =>
        j.id.slice(0, 8) +
        "   |   Leistung " +
        money(j.cents) +
        "   |   Anfahrt " +
        money(j.travel) +
        "   |   Provision " +
        money(j.fee),
    ),
    "",
    "Provision gesamt   " + money(jobs.reduce((s, j) => s + j.fee, 0)),
    "Die Anfahrt ist ausgenommen. Diese Übersicht bestätigt keine Auszahlung.",
    "TD Fahrzeugcodierung · Timo Drechsler · 01556 3047044",
  ];
}
