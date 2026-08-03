import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [sourceArg, outputArg] = process.argv.slice(2);
if (!sourceArg || !outputArg) throw new Error("usage: node scripts/render-svg-contact.mjs <svg-dir> <output.png>");
const root=path.resolve(import.meta.dirname,"..");
const source=path.resolve(root,sourceArg), output=path.resolve(root,outputArg);
const files=fs.readdirSync(source).filter((name)=>name.endsWith(".svg")).sort();
if (!files.length) throw new Error("no SVG files in "+source);
const thumbW=560, thumbH=318, labelH=38, gap=24, cols=2, rows=Math.ceil(files.length/cols);
const canvas=sharp({create:{width:cols*thumbW+(cols+1)*gap,height:rows*(thumbH+labelH)+(rows+1)*gap,channels:4,background:"#e8ece9"}});
const composites=[];
for(let i=0;i<files.length;i+=1){
  const x=gap+(i%cols)*(thumbW+gap), y=gap+Math.floor(i/cols)*(thumbH+labelH+gap);
  const image=await sharp(path.join(source,files[i])).resize(thumbW,thumbH,{fit:"contain",background:"#fffdf9"}).png().toBuffer();
  const label=Buffer.from(`<svg width="${thumbW}" height="${labelH}"><rect width="100%" height="100%" fill="#183c4b"/><text x="18" y="26" font-family="Arial" font-size="17" fill="white">${files[i]}</text></svg>`);
  composites.push({input:image,left:x,top:y},{input:label,left:x,top:y+thumbH});
}
fs.mkdirSync(path.dirname(output),{recursive:true});
await canvas.composite(composites).png().toFile(output);
console.log(`rendered ${files.length} SVG files to ${output}`);
