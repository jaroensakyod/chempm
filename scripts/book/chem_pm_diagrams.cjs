const fs = require("node:fs");
const path = require("node:path");

const ink = "#202B33";
const coral = "#C86543";
const ochre = "#DDB75F";
const muted = "#747B7F";
const pale = "#F4F1E8";

function svg(content, viewBox = "0 0 900 420") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" font-family="Tahoma, sans-serif">
  <rect width="100%" height="100%" fill="#FFFEFA"/>
  ${content}
</svg>`;
}

function writeDiagramAssets(root) {
  const out = path.join(root, "assets", "chem-pm-book");
  fs.mkdirSync(out, { recursive: true });

  const diagrams = {
    "rate-concentration-graph.svg": svg(`
      <text x="42" y="38" font-size="17" font-weight="700" fill="${ink}">ความเข้มข้นกับเวลา</text>
      <line x1="92" y1="350" x2="850" y2="350" stroke="${ink}" stroke-width="3"/>
      <line x1="92" y1="350" x2="92" y2="70" stroke="${ink}" stroke-width="3"/>
      <text x="810" y="386" font-size="14" fill="${muted}">เวลา</text>
      <text x="30" y="88" font-size="14" fill="${muted}">ความเข้มข้น</text>
      <path d="M92 92 C220 128 330 188 455 248 C580 307 700 330 850 338" fill="none" stroke="${coral}" stroke-width="7"/>
      <path d="M92 334 C240 319 350 285 455 228 C570 166 690 123 850 103" fill="none" stroke="${ink}" stroke-width="7"/>
      <line x1="390" y1="282" x2="558" y2="196" stroke="${ochre}" stroke-width="5"/>
      <circle cx="474" cy="239" r="8" fill="${ochre}"/>
      <text x="582" y="196" font-size="14" font-weight="700" fill="${ochre}">เส้นสัมผัส ณ ขณะหนึ่ง</text>
      <text x="718" y="321" font-size="14" font-weight="700" fill="${coral}">สารตั้งต้น</text>
      <text x="726" y="91" font-size="14" font-weight="700" fill="${ink}">ผลิตภัณฑ์</text>
    `),
    "activation-energy.svg": svg(`
      <text x="42" y="38" font-size="17" font-weight="700" fill="${ink}">เส้นทางพลังงานของปฏิกิริยา</text>
      <line x1="92" y1="350" x2="850" y2="350" stroke="${ink}" stroke-width="3"/>
      <line x1="92" y1="350" x2="92" y2="70" stroke="${ink}" stroke-width="3"/>
      <text x="733" y="386" font-size="14" fill="${muted}">ความคืบหน้าของปฏิกิริยา</text>
      <text x="32" y="88" font-size="14" fill="${muted}">พลังงาน</text>
      <path d="M105 288 C235 286 252 91 430 91 C605 91 616 224 830 225" fill="none" stroke="${coral}" stroke-width="7"/>
      <path d="M105 288 C245 286 281 163 430 163 C574 163 614 224 830 225" fill="none" stroke="${ochre}" stroke-width="7"/>
      <line x1="105" y1="288" x2="250" y2="288" stroke="${ink}" stroke-width="3"/>
      <line x1="685" y1="225" x2="830" y2="225" stroke="${ink}" stroke-width="3"/>
      <text x="112" y="312" font-size="14" font-weight="700" fill="${ink}">สารตั้งต้น</text>
      <text x="716" y="214" font-size="14" font-weight="700" fill="${ink}">ผลิตภัณฑ์</text>
      <text x="448" y="90" font-size="14" font-weight="700" fill="${coral}">ไม่มีตัวเร่ง</text>
      <text x="448" y="162" font-size="14" font-weight="700" fill="${ochre}">มีตัวเร่ง</text>
      <text x="612" y="330" font-size="13" fill="${muted}">ระดับต้น–ปลายคงเดิม จึงไม่เปลี่ยน ΔH</text>
    `),
    "collision-model.svg": svg(`
      <text x="42" y="38" font-size="17" font-weight="700" fill="${ink}">การชนที่เกิดผลต้องผ่านสองเงื่อนไข</text>
      <line x1="450" y1="72" x2="450" y2="372" stroke="#C8CCCE" stroke-width="2"/>
      <text x="228" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="${coral}">พลังงานไม่พอ</text>
      <text x="674" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="${ink}">พลังงานพอ + แนวชนเหมาะสม</text>
      <circle cx="160" cy="210" r="46" fill="${pale}" stroke="${coral}" stroke-width="6"/>
      <circle cx="296" cy="210" r="46" fill="${pale}" stroke="${coral}" stroke-width="6"/>
      <text x="160" y="218" text-anchor="middle" font-size="24" font-weight="700" fill="${coral}">A</text>
      <text x="296" y="218" text-anchor="middle" font-size="24" font-weight="700" fill="${coral}">B</text>
      <line x1="215" y1="210" x2="240" y2="210" stroke="${muted}" stroke-width="4" stroke-dasharray="7 7"/>
      <text x="228" y="292" text-anchor="middle" font-size="14" fill="${muted}">ชนแล้วแยกกลับ</text>
      <circle cx="590" cy="210" r="46" fill="${pale}" stroke="${ink}" stroke-width="6"/>
      <circle cx="726" cy="210" r="46" fill="${pale}" stroke="${ink}" stroke-width="6"/>
      <text x="590" y="218" text-anchor="middle" font-size="24" font-weight="700" fill="${ink}">A</text>
      <text x="726" y="218" text-anchor="middle" font-size="24" font-weight="700" fill="${ink}">B</text>
      <rect x="624" y="182" width="68" height="56" rx="28" fill="${ochre}" opacity=".78"/>
      <text x="658" y="215" text-anchor="middle" font-size="18" font-weight="700" fill="${ink}">AB</text>
      <text x="658" y="292" text-anchor="middle" font-size="14" fill="${muted}">ผ่านสภาวะก่อกัมมันต์</text>
    `),
    "equilibrium-concentration.svg": svg(`
      <text x="42" y="38" font-size="17" font-weight="700" fill="${ink}">สมดุลพลวัต: ค่าคงที่ แต่อัตราไม่หยุด</text>
      <line x1="92" y1="350" x2="850" y2="350" stroke="${ink}" stroke-width="3"/>
      <line x1="92" y1="350" x2="92" y2="70" stroke="${ink}" stroke-width="3"/>
      <text x="810" y="386" font-size="14" fill="${muted}">เวลา</text>
      <text x="30" y="88" font-size="14" fill="${muted}">ความเข้มข้น</text>
      <path d="M95 101 C210 153 294 208 405 238 C540 274 679 277 850 277" fill="none" stroke="${coral}" stroke-width="7"/>
      <path d="M95 329 C220 298 303 245 405 214 C536 174 690 172 850 172" fill="none" stroke="${ink}" stroke-width="7"/>
      <line x1="548" y1="78" x2="548" y2="350" stroke="${ochre}" stroke-width="3" stroke-dasharray="9 8"/>
      <text x="564" y="102" font-size="14" font-weight="700" fill="${ochre}">เข้าสู่สมดุล</text>
      <text x="708" y="265" font-size="14" font-weight="700" fill="${coral}">สารตั้งต้นคงที่</text>
      <text x="714" y="160" font-size="14" font-weight="700" fill="${ink}">ผลิตภัณฑ์คงที่</text>
    `),
    "ice-table.svg": svg(`
      <text x="42" y="38" font-size="17" font-weight="700" fill="${ink}">ตาราง ICE: เขียนการเปลี่ยนแปลงตามสัมประสิทธิ์</text>
      <line x1="118" y1="108" x2="835" y2="108" stroke="${ink}" stroke-width="4"/>
      <line x1="118" y1="176" x2="835" y2="176" stroke="#C8CCCE" stroke-width="2"/>
      <line x1="118" y1="244" x2="835" y2="244" stroke="#C8CCCE" stroke-width="2"/>
      <line x1="118" y1="312" x2="835" y2="312" stroke="${ink}" stroke-width="4"/>
      <line x1="230" y1="74" x2="230" y2="312" stroke="${ink}" stroke-width="3"/>
      <line x1="430" y1="74" x2="430" y2="312" stroke="#C8CCCE" stroke-width="2"/>
      <line x1="630" y1="74" x2="630" y2="312" stroke="#C8CCCE" stroke-width="2"/>
      <text x="330" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="${ink}">A</text>
      <text x="530" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="${ink}">B</text>
      <text x="730" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="${ink}">C</text>
      <text x="174" y="151" text-anchor="middle" font-size="15" font-weight="700" fill="${coral}">I</text>
      <text x="174" y="219" text-anchor="middle" font-size="15" font-weight="700" fill="${coral}">C</text>
      <text x="174" y="287" text-anchor="middle" font-size="15" font-weight="700" fill="${coral}">E</text>
      <text x="330" y="151" text-anchor="middle" font-size="16" fill="${ink}">a</text>
      <text x="530" y="151" text-anchor="middle" font-size="16" fill="${ink}">b</text>
      <text x="730" y="151" text-anchor="middle" font-size="16" fill="${ink}">c</text>
      <text x="330" y="219" text-anchor="middle" font-size="16" fill="${coral}">−αx</text>
      <text x="530" y="219" text-anchor="middle" font-size="16" fill="${coral}">−βx</text>
      <text x="730" y="219" text-anchor="middle" font-size="16" fill="${coral}">+γx</text>
      <text x="330" y="287" text-anchor="middle" font-size="16" fill="${ink}">a−αx</text>
      <text x="530" y="287" text-anchor="middle" font-size="16" fill="${ink}">b−βx</text>
      <text x="730" y="287" text-anchor="middle" font-size="16" fill="${ink}">c+γx</text>
      <text x="118" y="354" font-size="14" fill="${muted}">I = initial · C = change · E = equilibrium</text>
    `),
    "haber-process.svg": svg(`
      <text x="42" y="38" font-size="17" font-weight="700" fill="${ink}">กระบวนการฮาเบอร์: สมดุลกับอัตราต้องประนีประนอม</text>
      <rect x="72" y="92" width="190" height="82" fill="${pale}" stroke="${ink}" stroke-width="3"/>
      <rect x="355" y="92" width="190" height="82" fill="${pale}" stroke="${ink}" stroke-width="3"/>
      <rect x="638" y="92" width="190" height="82" fill="${pale}" stroke="${ink}" stroke-width="3"/>
      <text x="167" y="124" text-anchor="middle" font-size="15" font-weight="700" fill="${ink}">N₂ + 3H₂</text>
      <text x="167" y="150" text-anchor="middle" font-size="13" fill="${muted}">ทำให้บริสุทธิ์และอัด</text>
      <text x="450" y="122" text-anchor="middle" font-size="15" font-weight="700" fill="${coral}">เครื่องปฏิกรณ์</text>
      <text x="450" y="148" text-anchor="middle" font-size="13" fill="${muted}">Fe · อุณหภูมิพอเหมาะ · ความดันสูง</text>
      <text x="733" y="124" text-anchor="middle" font-size="15" font-weight="700" fill="${ink}">2NH₃</text>
      <text x="733" y="150" text-anchor="middle" font-size="13" fill="${muted}">ทำให้เย็นและแยกออก</text>
      <line x1="262" y1="133" x2="355" y2="133" stroke="${ochre}" stroke-width="6"/>
      <line x1="545" y1="133" x2="638" y2="133" stroke="${ochre}" stroke-width="6"/>
      <path d="M733 174 C733 286 465 296 175 224" fill="none" stroke="${muted}" stroke-width="4" stroke-dasharray="10 8"/>
      <text x="438" y="316" text-anchor="middle" font-size="14" fill="${muted}">แก๊สที่ยังไม่ทำปฏิกิริยาหมุนเวียนกลับ</text>
      <line x1="72" y1="365" x2="828" y2="365" stroke="${ink}" stroke-width="2"/>
      <text x="72" y="394" font-size="13" fill="${coral}">ผลได้สูง:</text>
      <text x="145" y="394" font-size="13" fill="${ink}">ความดันสูง · ดึง NH₃ ออก</text>
      <text x="468" y="394" font-size="13" fill="${coral}">อัตราเร็วพอ:</text>
      <text x="555" y="394" font-size="13" fill="${ink}">อุณหภูมิประนีประนอม · ตัวเร่ง Fe</text>
    `),
    "q-k-decision.svg": svg(`
      <text x="42" y="38" font-size="17" font-weight="700" fill="${ink}">เทียบ Q กับ K เพื่อบอกทิศทาง</text>
      <line x1="90" y1="220" x2="830" y2="220" stroke="${ink}" stroke-width="5"/>
      <circle cx="450" cy="220" r="16" fill="${ochre}" stroke="${ink}" stroke-width="3"/>
      <text x="450" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="${ink}">Q = K</text>
      <text x="450" y="270" text-anchor="middle" font-size="14" fill="${muted}">อยู่ที่สมดุล</text>
      <text x="215" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="${coral}">Q &lt; K</text>
      <text x="215" y="270" text-anchor="middle" font-size="14" fill="${muted}">สร้างผลิตภัณฑ์เพิ่ม</text>
      <text x="685" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="${coral}">Q &gt; K</text>
      <text x="685" y="270" text-anchor="middle" font-size="14" fill="${muted}">สร้างสารตั้งต้นเพิ่ม</text>
      <text x="42" y="360" font-size="14" fill="${muted}">Q ใช้องค์ประกอบ “ขณะนั้น” · K ใช้องค์ประกอบ “ที่สมดุล” ณ อุณหภูมิเดียวกัน</text>
    `),
  };

  for (const [name, source] of Object.entries(diagrams)) {
    fs.writeFileSync(path.join(out, name), source, "utf8");
  }
  return Object.fromEntries(Object.keys(diagrams).map((name) => [name, path.join(out, name)]));
}

module.exports = { writeDiagramAssets };
