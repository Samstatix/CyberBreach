import CyroAssistant from "../../apps/web/src/components/cyro/CyroAssistant";
import AccountPage from "../../apps/web/src/features/auth/AccountPage";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider, useAuth } from "../../apps/web/src/features/auth/AuthProvider";
import Workbench from "../../apps/web/src/features/academy/Workbench";
import { makeCase } from "../../apps/web/src/features/academy/workCases";

window.expected = stage => makeCase(0,stage,0).expected;
function Screen(){
 const {user,loading}=useAuth();
 return <><output>{loading?"loading":user?.id??"guest"}</output>{window.location.search==="?tutor"?<CyroAssistant/>:window.location.search==="?account"?<AccountPage/>:<Workbench/>}</>;
}
createRoot(document.getElementById("root")).render(
 <MemoryRouter><AuthProvider><Screen/></AuthProvider></MemoryRouter>
);
