import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import SocSimulationPanel from "./SocSimulationPanel";

export default function SocShiftPracticePage(){
  return <section className="section-page workbench-page">
    <Link className="back-link" to="/labs"><ArrowLeft size={14}/> BACK TO CYBER LABS</Link>
    <div className="eyebrow">PRACTICE / SYNTHETIC SIMULATION</div>
    <h1>SOC shift practice</h1>
    <SocSimulationPanel/>
  </section>;
}
