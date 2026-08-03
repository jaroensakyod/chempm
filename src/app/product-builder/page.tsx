import UnifiedNav from "@/components/UnifiedNav";
import ProductPackBuilder from "./ProductPackBuilder";
import presetsData from "../../../content/unified/product-presets.json";
import masterData from "../../../content/unified/master-chemistry-map.json";

export default function ProductBuilderPage() {
  return <main className="min-h-screen bg-[#f4f1eb] text-[#202b33]"><UnifiedNav /><ProductPackBuilder presets={presetsData.presets} units={masterData.units.map(({ id, title }) => ({ id, title }))} tracks={masterData.tracks} /></main>;
}
