type CyroOrbProps = { className?: string; label?: string };

export default function CyroOrb({ className = "", label = "CYRO" }: CyroOrbProps) {
  return (
    <div className={"cyro-orb " + className} role="img" aria-label={label + ", CyberBreach AI guide"}>
      <div className="cyro-orb-aura" />
      <div className="cyro-orb-ring cyro-orb-ring-outer"><i /><i /><i /></div>
      <div className="cyro-orb-ring cyro-orb-ring-inner" />
      <div className="cyro-orb-core">
        <div className="cyro-orb-face"><i /><i /></div>
        <div className="cyro-orb-mouth" />
      </div>
      <span className="cyro-orb-spark spark-a" />
      <span className="cyro-orb-spark spark-b" />
      <span className="cyro-orb-spark spark-c" />
      <span className="cyro-orb-signal">SIGNAL ACTIVE</span>
      <span className="cyro-orb-name">{label}</span>
    </div>
  );
}
