// ساخت فایل Word از دیتای متنی گزارش (بدون تصاویر) — بدون وابستگی خارجی
import { readFileSync, writeFileSync } from "node:fs";

const SRC = new URL("./monthly-report.md", import.meta.url);
const OUT = new URL("./monthly-report.docx", import.meta.url);

const FONT = "Tahoma";
const BODY = 22; // نیم‌پوینت → 11pt
const CAPTION = 19;
const H1 = 32;
const H2 = 26;
const H3 = 23;
const TITLE = 40;

/* ---------------- helpers ---------------- */
const esc = (s) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const faDigits = (s) =>
  s.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

function rpr({ size = BODY, bold = false, italic = false, color = null, mono = false } = {}) {
  const font = mono ? "Consolas" : FONT;
  return (
    `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>` +
    (bold ? "<w:b/><w:bCs/>" : "") +
    (italic ? "<w:i/><w:iCs/>" : "") +
    (color ? `<w:color w:val="${color}"/>` : "") +
    `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/><w:rtl/></w:rPr>`
  );
}

function run(text, opts) {
  if (text === "") return "";
  return `<w:r>${rpr(opts)}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
}

// **bold**  *italic*  `code`  [text](url)
function inline(text, base = {}) {
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]*\))/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out += run(text.slice(last, m.index), base);
    const tok = m[0];
    if (tok.startsWith("**")) {
      out += inline(tok.slice(2, -2), { ...base, bold: true });
    } else if (tok.startsWith("`")) {
      out += run(tok.slice(1, -1), { ...base, mono: true });
    } else if (tok.startsWith("[")) {
      const label = tok.replace(/^\[([^\]]+)\]\([^)]*\)$/, "$1");
      out += run(label, base);
    } else {
      out += inline(tok.slice(1, -1), { ...base, italic: true });
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out += run(text.slice(last), base);
  return out;
}

function p(content, { align = "both", size = BODY, bold = false, color = null, before = 0, after = 60, numId = null, indentRight = null, keepNext = false } = {}) {
  const pPr =
    "<w:pPr>" +
    (keepNext ? "<w:keepNext/>" : "") +
    (numId ? `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${numId}"/></w:numPr>` : "") +
    "<w:bidi/>" +
    `<w:spacing w:before="${before}" w:after="${after}" w:line="300" w:lineRule="auto"/>` +
    (indentRight ? `<w:ind w:right="${indentRight}"/>` : "") +
    `<w:jc w:val="${align}"/>` +
    rpr({ size, bold, color }) +
    "</w:pPr>";
  return `<w:p>${pPr}${content || inline("", { size, bold, color })}</w:p>`;
}

/* ---------------- tables ---------------- */
const CELL_BORDER =
  '<w:tblBorders>' +
  ["top", "left", "bottom", "right", "insideH", "insideV"]
    .map((s) => `<w:${s} w:val="single" w:sz="6" w:space="0" w:color="BFC9D6"/>`)
    .join("") +
  "</w:tblBorders>";

function cell(text, { header = false, width = null } = {}) {
  const tcPr =
    "<w:tcPr>" +
    (width ? `<w:tcW w:w="${width}" w:type="dxa"/>` : "") +
    '<w:shd w:val="clear" w:color="auto" w:fill="' + (header ? "EEF2F8" : "FFFFFF") + '"/>' +
    '<w:vAlign w:val="center"/>' +
    "</w:tcPr>";
  const body = `<w:p><w:pPr><w:bidi/><w:spacing w:before="20" w:after="20" w:line="260" w:lineRule="auto"/><w:jc w:val="right"/></w:pPr>${inline(
    text,
    { size: header ? 20 : 20, bold: header }
  )}</w:p>`;
  return `<w:tc>${tcPr}${body}</w:tc>`;
}

function table(rows) {
  const [head, ...rest] = rows;
  const xml =
    '<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:bidiVisual/>' +
    '<w:tblW w:w="5000" w:type="pct"/>' +
    CELL_BORDER +
    '<w:tblLayout w:type="autofit"/>' +
    "</w:tblPr>" +
    `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${head
      .map((c) => cell(c, { header: true }))
      .join("")}</w:tr>` +
    rest
      .map((r) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((c) => cell(c)).join("")}</w:tr>`)
      .join("") +
    '</w:tbl><w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="80"/></w:pPr></w:p>';
  return xml;
}

/* ---------------- markdown → body ---------------- */
const md = readFileSync(SRC, "utf8").replace(/\r\n/g, "\n");
const lines = md.split("\n");

const splitRow = (line) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

let body = "";
let i = 0;

while (i < lines.length) {
  const line = lines[i];
  const t = line.trim();

  if (t === "") { i++; continue; }

  // جداکننده
  if (/^-{3,}$/.test(t)) {
    body +=
      '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="D9DEE7"/></w:pBdr><w:bidi/><w:spacing w:before="120" w:after="120"/></w:pPr></w:p>';
    i++;
    continue;
  }

  // تصاویر: متن گزارش بدون تصویر
  if (/^<img\b/i.test(t)) {
    i++;
    continue;
  }

  // جدول
  if (t.startsWith("|")) {
    const rows = [];
    while (i < lines.length && lines[i].trim().startsWith("|")) {
      const r = splitRow(lines[i]);
      if (!r.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(r);
      i++;
    }
    if (rows.length) body += table(rows);
    continue;
  }

  // تیترها
  let m;
  if ((m = t.match(/^#\s+(.*)$/))) {
    body += p(inline(m[1], { size: TITLE, bold: true, color: "1F3864" }), {
      align: "center", size: TITLE, bold: true, color: "1F3864", before: 0, after: 240,
    });
    i++; continue;
  }
  if ((m = t.match(/^##\s+(.*)$/))) {
    body += p(inline(m[1], { size: H1, bold: true, color: "1F3864" }), {
      align: "right", size: H1, bold: true, color: "1F3864", before: 320, after: 140, keepNext: true,
    });
    i++; continue;
  }
  if ((m = t.match(/^###\s+(.*)$/))) {
    body += p(inline(m[1], { size: H2, bold: true, color: "23527C" }), {
      align: "right", size: H2, bold: true, color: "23527C", before: 240, after: 100, keepNext: true,
    });
    i++; continue;
  }
  if ((m = t.match(/^####\s+(.*)$/))) {
    body += p(inline(m[1], { size: H3, bold: true, color: "33475B" }), {
      align: "right", size: H3, bold: true, color: "33475B", before: 200, after: 80, keepNext: true,
    });
    i++; continue;
  }

  // بولت
  if ((m = t.match(/^[-*]\s+(.*)$/))) {
    body += p(inline(m[1], { size: BODY }), { numId: 1, after: 70 });
    i++; continue;
  }

  // فهرست شماره‌دار (فهرست مطالب)
  if ((m = t.match(/^(\d+)\.\s+(.*)$/))) {
    const n = faDigits(m[1]);
    body += p(run(`${n}. `, { size: BODY, bold: true }) + inline(m[2], { size: BODY }), {
      align: "right", indentRight: 360, after: 70,
    });
    i++; continue;
  }

  // کپشن ایتالیک
  if ((m = t.match(/^\*(?!\*)(.+)\*$/))) {
    body += p(inline(m[1], { size: CAPTION, italic: true, color: "5A6B7D" }), {
      align: "center", size: CAPTION, italic: true, color: "5A6B7D", before: 40, after: 160,
    });
    i++; continue;
  }

  // پاراگراف معمولی
  body += p(inline(t, { size: BODY }), { after: 120 });
  i++;
}

const documentXml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
  "<w:body>" +
  body +
  '<w:sectPr><w:bidi/>' +
  '<w:pgSz w:w="11906" w:h="16838"/>' +
  '<w:pgMar w:top="1247" w:right="1418" w:bottom="1247" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/>' +
  '<w:cols w:space="708"/>' +
  "</w:sectPr></w:body></w:document>";

const stylesXml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
  "<w:docDefaults><w:rPrDefault><w:rPr>" +
  `<w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:cs="${FONT}"/>` +
  `<w:sz w:val="${BODY}"/><w:szCs w:val="${BODY}"/><w:lang w:val="fa-IR" w:bidi="fa-IR"/>` +
  "</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>" +
  '<w:spacing w:after="60" w:line="300" w:lineRule="auto"/><w:bidi/>' +
  "</w:pPr></w:pPrDefault></w:docDefaults>" +
  `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:bidi/><w:jc w:val="both"/></w:pPr><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:cs="${FONT}"/><w:sz w:val="${BODY}"/><w:szCs w:val="${BODY}"/></w:rPr></w:style>` +
  '<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>' +
  ["top", "left", "bottom", "right", "insideH", "insideV"]
    .map((s) => `<w:${s} w:val="single" w:sz="6" w:space="0" w:color="BFC9D6"/>`)
    .join("") +
  "</w:tblBorders></w:tblPr></w:style>" +
  "</w:styles>";

const numberingXml =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
  '<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>' +
  '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="right"/>' +
  '<w:pPr><w:bidi/><w:ind w:right="360" w:hanging="220"/></w:pPr>' +
  `<w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:cs="${FONT}"/><w:sz w:val="${BODY}"/><w:szCs w:val="${BODY}"/></w:rPr></w:lvl>` +
  "</w:abstractNum>" +
  '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>' +
  "</w:numbering>";

const contentTypes =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
  '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
  '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>' +
  "</Types>";

const rootRels =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
  "</Relationships>";

const docRels =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
  '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>' +
  "</Relationships>";

/* ---------------- zip (store) ---------------- */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipFiles(files) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, "utf8");
    const data = Buffer.from(f.data, "utf8");
    const crc = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(0, 8); // store
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x21, 12); // 1980-01-01
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);

    parts.push(local, name, data);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0x0800, 8);
    cd.writeUInt16LE(0, 10);
    cd.writeUInt16LE(0, 12);
    cd.writeUInt16LE(0x21, 14);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(data.length, 20);
    cd.writeUInt32LE(data.length, 24);
    cd.writeUInt16LE(name.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34);
    cd.writeUInt16LE(0, 36);
    cd.writeUInt32LE(0, 38);
    cd.writeUInt32LE(offset, 42);
    central.push(cd, name);

    offset += 30 + name.length + data.length;
  }
  const centralBuf = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...parts, centralBuf, eocd]);
}

const docx = zipFiles([
  { name: "[Content_Types].xml", data: contentTypes },
  { name: "_rels/.rels", data: rootRels },
  { name: "word/document.xml", data: documentXml },
  { name: "word/styles.xml", data: stylesXml },
  { name: "word/numbering.xml", data: numberingXml },
  { name: "word/_rels/document.xml.rels", data: docRels },
]);

writeFileSync(OUT, docx);
console.log("written:", OUT.pathname.replace(/^\//, ""), docx.length, "bytes");
