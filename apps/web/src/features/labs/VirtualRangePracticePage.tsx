import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import VirtualRangePanel from "./VirtualRangePanel";

export default function VirtualRangePracticePage(){
  return <section className="section-page workbench-page">
    <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
    <div className="eyebrow">PRACTICE / SYNTHETIC SIMULATION</div>
    <h1>Network policy practice</h1>
    <VirtualRangePanel/>
  </section>;
}
