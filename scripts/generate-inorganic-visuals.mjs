import fs from "node:fs";
import path from "node:path";

const ROOT=path.resolve(import.meta.dirname,".."), OUT=path.join(ROOT,"public","images","ch17");
fs.mkdirSync(OUT,{recursive:true});
const esc=(s)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const base=(title,kicker,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="680" viewBox="0 0 1200 680">
<defs><marker id="a" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0L9 3L0 6Z" fill="#12645b"/></marker><style>
.t{font-family:'Noto Sans Thai','Leelawadee UI',sans-serif;fill:#183c4b}.h{font-size:34px;font-weight:700}.k{font-size:16px;font-weight:700;letter-spacing:1.5px;fill:#d36545}.b{font-size:22px}.s{font-size:18px}.x{font-size:16px;fill:#55717b}.line{stroke:#12645b;stroke-width:3;fill:none}.dash{stroke:#86aaa2;stroke-width:2;fill:none;stroke-dasharray:8 7}.soft{fill:#edf6f2}.warm{fill:#fff3e6}.ink{fill:#183c4b}.teal{fill:#12645b}.coral{fill:#d36545}text[fill="#ffffff"]{fill:#fff}text[fill="#dcece6"]{fill:#dcece6}
</style></defs><rect width="1200" height="680" fill="#fffdf9"/><text x="70" y="58" class="t k">${esc(kicker)}</text><text x="70" y="105" class="t h">${esc(title)}</text><path d="M70 126H1130" stroke="#c9d9d3" stroke-width="2"/>${body}</svg>`;
const tx=(x,y,text,cls="b",anchor="start")=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="t ${cls}">${esc(text)}</text>`;
const line=(x1,y1,x2,y2,extra="")=>`<path d="M${x1} ${y1}L${x2} ${y2}" class="line" ${extra}/>`;
const box=(x,y,w,h,fill="#edf6f2",r=18)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="#b8d0c9" stroke-width="2"/>`;

const files={
"oxide-trend.svg":base("แนวโน้มออกไซด์ในหนึ่งคาบ","PERIODIC TREND",
  `${line(120,330,1070,330,'marker-end="url(#a)"')}${tx(120,295,"โลหะมาก",'s')}${tx(1070,295,"อโลหะมาก",'s','end')}
  ${[[160,"Na₂O","เบส"],[385,"MgO","เบส"],[600,"Al₂O₃","amphoteric"],[815,"SiO₂","กรด"],[1030,"SO₃","กรด"]].map(([x,a,b],i)=>`${box(x-80,365,160,105,i===2?'#fff3e6':'#edf6f2')}${tx(x,410,a,'b','middle')}${tx(x,445,b,'s','middle')}`).join('')}
  ${tx(600,535,"ionic character ลดลง  •  covalent character เพิ่มขึ้น",'b','middle')}${tx(600,590,"ตรวจเลขออกซิเดชันและข้อยกเว้นก่อนใช้แนวโน้ม",'x','middle')}`),
"born-haber-cycle.svg":base("วงจร Born–Haber: รักษาเครื่องหมายทุกขั้น","ENERGY LEDGER",
  `${line(170,555,170,190,'marker-end="url(#a)"')}${tx(105,370,"พลังงาน",'s','middle')}
  ${box(230,510,250,70,'#edf6f2')}${tx(355,553,"ธาตุในสถานะมาตรฐาน",'s','middle')}
  ${box(230,200,250,70,'#fff3e6')}${tx(355,243,"ไอออนแก๊ส",'s','middle')}
  ${box(790,385,260,78,'#edf6f2')}${tx(920,432,"ผลึก MX(s)",'b','middle')}
  ${line(480,235,780,405,'marker-end="url(#a)"')}${tx(650,285,"ΔH lattice, formation",'s','middle')}
  ${line(480,545,780,440,'marker-end="url(#a)"')}${tx(635,515,"ΔH°f",'s','middle')}
  ${tx(540,175,"atomization + bond dissociation + IE + EA",'s')}${tx(600,610,"กฎของ Hess: ผลรวมเส้นทางใด ๆ ต้องให้ ΔH เดียวกัน",'b','middle')}`),
"oxidation-ledger.svg":base("บัญชีประจุ → oxidation state → d count","CHARGE FIRST",
  `${box(100,210,255,120)}${tx(228,255,"1  รวมประจุลิแกนด์",'b','middle')}${tx(228,295,"Σq ligand",'s','middle')}
  ${line(355,270,455,270,'marker-end="url(#a)"')}${box(455,210,290,120,'#fff3e6')}${tx(600,255,"2  หา oxidation state",'b','middle')}${tx(600,295,"x + Σq = q complex",'s','middle')}
  ${line(745,270,845,270,'marker-end="url(#a)"')}${box(845,210,255,120)}${tx(973,255,"3  หา d count",'b','middle')}${tx(973,295,"group − x",'s','middle')}
  ${line(600,330,600,430,'marker-end="url(#a)"')}${box(405,430,390,105,'#183c4b')}${tx(600,474,"ตรวจด้วย spin • สี • แม่เหล็ก",'b','middle').replace('class="t b"','class="t b" fill="#ffffff"')}${tx(600,510,"หลักฐานต้องสอดคล้องกัน",'s','middle').replace('class="t s"','class="t s" fill="#dcece6"')}`),
"coordination-language.svg":base("อ่านสูตรสารเชิงซ้อนอย่างเป็นระบบ","FORMULA → NAME → SHAPE",
  `${tx(600,195,"[ Co (NH₃)₄ Cl₂ ] Cl",'h','middle')}${line(290,220,910,220)}
  ${line(410,235,260,340,'marker-end="url(#a)"')}${line(600,235,600,340,'marker-end="url(#a)"')}${line(810,235,950,340,'marker-end="url(#a)"')}
  ${box(120,350,285,125)}${tx(262,393,"coordination sphere",'b','middle')}${tx(262,430,"สิ่งที่จับโลหะโดยตรง",'s','middle')}
  ${box(458,350,285,125,'#fff3e6')}${tx(600,393,"oxidation state",'b','middle')}${tx(600,430,"Co = +3",'s','middle')}
  ${box(795,350,285,125)}${tx(938,393,"counterion",'b','middle')}${tx(938,430,"Cl⁻ นอกวงเล็บ",'s','middle')}
  ${tx(600,555,"CN นับ donor atoms — ไม่ได้นับจำนวนชนิดลิแกนด์",'b','middle')}`),
"isomerism-map.svg":base("เปลี่ยนอะไร จึงเป็นไอโซเมอร์ชนิดไหน","ISOMER MAP",
  `${box(80,200,245,115)}${tx(203,243,"ตำแหน่งใน geometry",'s','middle')}${tx(203,280,"cis/trans • fac/mer",'b','middle')}
  ${box(352,200,245,115,'#fff3e6')}${tx(475,243,"ภาพสะท้อนซ้อนไม่ได้",'s','middle')}${tx(475,280,"optical Δ / Λ",'b','middle')}
  ${box(624,200,245,115)}${tx(747,243,"donor atom เปลี่ยน",'s','middle')}${tx(747,280,"linkage",'b','middle')}
  ${box(896,200,225,115,'#fff3e6')}${tx(1008,243,"sphere ↔ counterion",'s','middle')}${tx(1008,280,"ionization",'b','middle')}
  ${line(200,390,1000,390,'marker-end="url(#a)"')}${tx(200,430,"วาด candidate",'s')}${tx(600,430,"ตัดภาพที่หมุนซ้อนกัน",'s','middle')}${tx(1000,430,"ตรวจภาพสะท้อน",'s','end')}
  ${tx(600,535,"อย่านับมุมมองใหม่เป็นโครงสร้างใหม่",'b','middle')}`),
"cft-splitting.svg":base("Crystal field splitting: ชุดต่ำ–ชุดสูง","ORBITAL ENERGY",
  `${tx(325,180,"octahedral",'b','middle')}${tx(875,180,"tetrahedral",'b','middle')}
  ${line(185,470,465,470)}${line(185,495,465,495)}${line(185,520,465,520)}${tx(485,500,"t₂g  −0.4Δo",'s')}
  ${line(235,285,415,285)}${line(235,310,415,310)}${tx(435,305,"e g  +0.6Δo",'s')}
  ${line(735,465,1015,465)}${line(735,490,1015,490)}${tx(1035,485,"e  −0.6Δt",'s')}
  ${line(765,275,985,275)}${line(765,300,985,300)}${line(765,325,985,325)}${tx(1005,307,"t₂  +0.4Δt",'s')}
  ${tx(600,595,"barycenter คงเดิม  •  Δt ≈ 4Δo/9",'b','middle')}`),
"spin-choice.svg":base("Δ แข่งกับ P: เลือก high spin หรือ low spin","SPIN DECISION",
  `${box(105,215,410,235)}${tx(310,260,"Δo < P",'h','middle')}${tx(310,310,"ขึ้น e g ก่อนจับคู่",'b','middle')}${tx(310,355,"HIGH SPIN",'h','middle')}${tx(310,405,"unpaired มาก",'s','middle')}
  ${box(685,215,410,235,'#fff3e6')}${tx(890,260,"Δo > P",'h','middle')}${tx(890,310,"จับคู่ใน t₂g ก่อน",'b','middle')}${tx(890,355,"LOW SPIN",'h','middle')}${tx(890,405,"unpaired น้อย",'s','middle')}
  ${line(515,335,685,335,'marker-end="url(#a)"')}${tx(600,520,"ใช้กับ octahedral d⁴–d⁷ เป็นหลัก",'b','middle')}${tx(600,565,"tetrahedral ส่วนใหญ่มัก high spin เพราะ Δt เล็ก",'s','middle')}`),
"magnetism-workflow.svg":base("จากโครงสร้างอิเล็กตรอนไปสู่แม่เหล็ก","SPIN-ONLY MODEL",
  `${tx(170,240,"d count",'b','middle')}${line(235,233,390,233,'marker-end="url(#a)"')}${tx(470,240,"spin state",'b','middle')}${line(550,233,705,233,'marker-end="url(#a)"')}${tx(790,240,"นับ n",'b','middle')}${line(850,233,995,233,'marker-end="url(#a)"')}${tx(1040,240,"μ",'b','middle')}
  ${box(330,340,540,105,'#183c4b')}${tx(600,390,"μ = √[n(n+2)]  BM",'h','middle').replace('class="t h"','class="t h" fill="#ffffff"')}
  ${tx(600,520,"n = 0 → diamagnetic   |   n > 0 → paramagnetic",'b','middle')}${tx(600,570,"ค่าจริงอาจมี orbital contribution — ใช้เป็นแบบจำลองเริ่มต้น",'x','middle')}`),
"color-field-map.svg":base("สนามลิแกนด์เชื่อมกับพลังงานและสี","SPECTROCHEMICAL SERIES",
  `${line(120,245,1080,245,'marker-end="url(#a)"')}${tx(120,210,"สนามอ่อน",'s')}${tx(1080,210,"สนามแรง",'s','end')}
  ${tx(600,285,"I⁻  <  Br⁻  <  Cl⁻  <  F⁻  <  H₂O  <  NH₃  <  en  <  CN⁻",'b','middle')}
  ${box(170,365,250,100)}${tx(295,405,"Δ เพิ่ม",'h','middle')}${tx(295,440,"field strength",'s','middle')}
  ${line(420,415,540,415,'marker-end="url(#a)"')}${box(540,365,250,100,'#fff3e6')}${tx(665,405,"E เพิ่ม",'h','middle')}${tx(665,440,"E = hc/λ",'s','middle')}
  ${line(790,415,910,415,'marker-end="url(#a)"')}${box(910,365,180,100)}${tx(1000,405,"λ ลด",'h','middle')}${tx(1000,440,"ดูดกลืน",'s','middle')}
  ${tx(600,555,"สีที่เห็น ≠ สีที่ดูดกลืน — มักเป็นสีเติมเต็ม",'b','middle')}`),
"formation-chelate.svg":base("ค่าคงที่การเกิดในสารละลายจริง","FORMATION EQUILIBRIA",
  `${tx(130,230,"M + L",'h')}${line(270,220,445,220,'marker-end="url(#a)"')}${tx(360,195,"K₁",'s','middle')}${tx(465,230,"ML",'h')}${line(540,220,715,220,'marker-end="url(#a)"')}${tx(625,195,"K₂",'s','middle')}${tx(735,230,"ML₂",'h')}
  ${box(165,335,330,120)}${tx(330,380,"β₂ = K₁K₂",'h','middle')}${tx(330,420,"overall stability",'s','middle')}
  ${box(705,335,330,120,'#fff3e6')}${tx(870,380,"K′ = αL Kf",'h','middle')}${tx(870,420,"pH + side reactions",'s','middle')}
  ${line(495,395,705,395,'marker-end="url(#a)"')}${tx(600,540,"chelate effect: หลายจุดยึด + entropy — แต่ต้องตรวจ conditional equilibrium",'b','middle')}`),
"substitution-organometallic.svg":base("อัตราการแทนที่และการนับอิเล็กตรอน","KINETICS × ELECTRON COUNT",
  `${box(90,195,455,130)}${tx(317,240,"ASSOCIATIVE",'h','middle')}${tx(317,280,"ลิแกนด์ใหม่เข้าก่อน • CN เพิ่มชั่วคราว",'s','middle')}
  ${box(655,195,455,130,'#fff3e6')}${tx(883,240,"DISSOCIATIVE",'h','middle')}${tx(883,280,"ลิแกนด์เดิมหลุดก่อน • CN ลดชั่วคราว",'s','middle')}
  ${line(600,350,600,440,'marker-end="url(#a)"')}${box(280,445,640,100,'#183c4b')}${tx(600,486,"stable ≠ inert   |   18e เป็นแนวโน้ม ไม่ใช่กฎบังคับ",'b','middle').replace('class="t b"','class="t b" fill="#ffffff"')}${tx(600,520,"เลือก ionic หรือ neutral method แล้วใช้ให้คงที่",'s','middle').replace('class="t s"','class="t s" fill="#dcece6"')}`),
"qualitative-synthesis.svg":base("จากการแยกไอออนสู่สูตรผลิตภัณฑ์ที่ยืนยันได้","EVIDENCE CHAIN",
  `${[ [145,"ควบคุม pH"],[365,"แยก/ตกตะกอน"],[600,"confirmatory test"],[835,"สังเคราะห์–ทำแห้ง"],[1055,"ยืนยันสูตร"]].map(([x,t],i)=>`${i?line(x-160,300,x-90,300,'marker-end="url(#a)"'):''}<circle cx="${x}" cy="300" r="66" fill="${i%2?'#fff3e6':'#edf6f2'}" stroke="#12645b" stroke-width="2"/>${tx(x,294,t,'s','middle')}${tx(x,324,String(i+1).padStart(2,'0'),'k','middle')}`).join('')}
  ${tx(600,445,"blank • positive control • interference control",'b','middle')}${tx(600,500,"composition + IR/UV–Vis + conductivity + magnetism",'b','middle')}${tx(600,560,"ผลได้สูงไม่แทนความบริสุทธิ์ — หลักฐานต่างชนิดต้องสอดคล้องกัน",'x','middle')}`)
};
for(const [name,svg] of Object.entries(files)) fs.writeFileSync(path.join(OUT,name),svg,"utf8");
console.log(`created ${Object.keys(files).length} inorganic visuals`);
