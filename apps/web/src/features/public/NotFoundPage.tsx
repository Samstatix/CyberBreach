import { Link } from "react-router-dom";
import { ArrowLeft, Database, ShieldAlert } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="cb-error-page" role="main">
      <div className="cb-error-panel">
        <span className="cb-error-code">ROUTE NOT FOUND · 404</span>
        <div className="cb-error-mark" aria-hidden="true"><ShieldAlert size={30}/></div>
        <p className="cb-error-kicker">THIS ROUTE DOES NOT EXIST</p>
        <h1>We couldn't find that page.</h1>
        <p className="cb-error-copy">
          The address may be outdated, the page may have moved, or the link may
          contain a typo. This is a missing page, not evidence of an intrusion.
        </p>
        <div className="cb-error-actions">
          <Link to="/">RETURN HOME</Link>
          <Link to="/public-data"><Database size={15}/> EXPLORE PUBLIC DATA</Link>
          <button type="button" onClick={() => window.history.back()}><ArrowLeft size={15}/> GO BACK</button>
        </div>
        <p className="cb-error-foot">Error 404 · CyberBreach</p>
      </div>
    </main>
  );
}
