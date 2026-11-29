import { useState } from "react";
import { Bluetooth, Cpu, ShieldCheck, Smartphone, Wifi } from "lucide-react";
import { assessBlePairing, assessFirmware, assessMobileApp, assessWifiProfile } from "./wirelessMobileIotLogic";

export default function WirelessMobileIotLab() {
  const [wifi, setWifi] = useState({ encryption: "WPA2" as "WPA3" | "WPA2" | "WEP" | "Open", wpsEnabled: true, adminPasswordChanged: false, firmwareCurrent: false, guestIsolated: false });
  const wifiResult = assessWifiProfile(wifi);
  const [mobile, setMobile] = useState({ permissions: ["CAMERA", "READ_SMS", "ACCESS_FINE_LOCATION"], exportedComponents: 2, cleartextTraffic: true, backupsEnabled: true, debuggable: true });
  const mobileResult = assessMobileApp(mobile);
  const [ble, setBle] = useState({ pairing: "Just Works" as "Just Works" | "Passkey" | "Numeric comparison", bonding: false, legacyPairing: true, sensitiveData: true });
  const bleResult = assessBlePairing(ble);
  const [firmware, setFirmware] = useState({ versionCurrent: false, signatureVerified: false, secureBoot: false, debugInterfaceLocked: false, secretsInImage: true });
  const firmwareResult = assessFirmware(firmware);
  const toggle = <T extends Record<string, boolean>>(setter: (fn: (current: T) => T) => void, key: keyof T, value: boolean) => setter(current => ({ ...current, [key]: value }));
  const checklist = (items: Array<{key:string;label:string;checked:boolean;change:(value:boolean)=>void}>) => items.map(item => <label className="web-security-toggle" key={item.key}><input type="checkbox" checked={item.checked} onChange={event=>item.change(event.target.checked)}/>{item.label}</label>);
  const score = (title:string,status:string,findings:string[],scoreValue?:number) => <div className="workbench-result-card"><span className="eyebrow">{title}</span><strong className={findings.length ? "web-status-error" : "web-status-ok"}>{status}{scoreValue === undefined ? "" : ` · ${scoreValue}/5`}</strong>{findings.length ? findings.map((finding,index)=><p key={index}>{finding}</p>) : <p>No modeled findings. Continue with a real security review in an authorized environment.</p>}</div>;
  return <div className="workbench-module">
    <div className="workbench-module-heading"><span className="eyebrow">WIRELESS / MOBILE / IOT SECURITY</span><h2>Assess connected technology without touching real devices.</h2><p>Review fictional router settings, a sample mobile-app manifest, Bluetooth pairing choices and embedded-device firmware controls.</p></div>
    <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Simulation only: no Wi-Fi scanning, Bluetooth pairing, device discovery, APK parsing, firmware extraction or network communication occurs. Never test devices or networks without permission.</span></div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><Wifi size={14}/> WI-FI ROUTER CONFIGURATION</span>
        <label>Wireless encryption<select value={wifi.encryption} onChange={e=>setWifi(v=>({...v,encryption:e.target.value as typeof v.encryption}))}><option>WPA3</option><option>WPA2</option><option>WEP</option><option>Open</option></select></label>
        {checklist([{key:"wps",label:"WPS enabled",checked:wifi.wpsEnabled,change:v=>setWifi(s=>({...s,wpsEnabled:v}))},{key:"admin",label:"Default admin password changed",checked:wifi.adminPasswordChanged,change:v=>setWifi(s=>({...s,adminPasswordChanged:v}))},{key:"firmware",label:"Router firmware current",checked:wifi.firmwareCurrent,change:v=>setWifi(s=>({...s,firmwareCurrent:v}))},{key:"guest",label:"Guest network isolated",checked:wifi.guestIsolated,change:v=>setWifi(s=>({...s,guestIsolated:v}))}])}
      </div>{score("WIRELESS CONFIGURATION",wifiResult.status,wifiResult.findings,wifiResult.score)}
    </div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><Smartphone size={14}/> MOBILE APP MANIFEST REVIEW</span><p className="workbench-hint">Fictional manifest permissions and release settings. Uncheck permissions that are not justified by a feature.</p>
        {["CAMERA","READ_SMS","ACCESS_FINE_LOCATION"].map(permission=><label className="web-security-toggle" key={permission}><input type="checkbox" checked={mobile.permissions.includes(permission)} onChange={e=>setMobile(s=>({...s,permissions:e.target.checked?[...s.permissions,permission]:s.permissions.filter(p=>p!==permission)}))}/>{permission}</label>)}
        <label>Exported components<select value={mobile.exportedComponents} onChange={e=>setMobile(s=>({...s,exportedComponents:Number(e.target.value)}))}><option value={0}>0</option><option value={1}>1</option><option value={2}>2</option><option value={4}>4</option></select></label>
        {checklist([{key:"clear",label:"Cleartext traffic allowed",checked:mobile.cleartextTraffic,change:v=>setMobile(s=>({...s,cleartextTraffic:v}))},{key:"backup",label:"App backups enabled",checked:mobile.backupsEnabled,change:v=>setMobile(s=>({...s,backupsEnabled:v}))},{key:"debug",label:"Release build is debuggable",checked:mobile.debuggable,change:v=>setMobile(s=>({...s,debuggable:v}))}])}
      </div>{score("MOBILE APP REVIEW",mobileResult.status,mobileResult.findings,mobileResult.score)}
    </div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><Bluetooth size={14}/> BLUETOOTH LE PAIRING</span>
        <label>Pairing method<select value={ble.pairing} onChange={e=>setBle(s=>({...s,pairing:e.target.value as typeof s.pairing}))}><option>Just Works</option><option>Passkey</option><option>Numeric comparison</option></select></label>
        {checklist([{key:"bond",label:"Authenticated bond retained",checked:ble.bonding,change:v=>setBle(s=>({...s,bonding:v}))},{key:"legacy",label:"Legacy pairing allowed",checked:ble.legacyPairing,change:v=>setBle(s=>({...s,legacyPairing:v}))},{key:"sensitive",label:"Sensitive data is exchanged",checked:ble.sensitiveData,change:v=>setBle(s=>({...s,sensitiveData:v}))}])}
      </div>{score("PAIRING REVIEW",bleResult.status,bleResult.findings)}
    </div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><Cpu size={14}/> IOT FIRMWARE BASELINE</span>
        {checklist([{key:"version",label:"Approved firmware version current",checked:firmware.versionCurrent,change:v=>setFirmware(s=>({...s,versionCurrent:v}))},{key:"signature",label:"Firmware signature verified",checked:firmware.signatureVerified,change:v=>setFirmware(s=>({...s,signatureVerified:v}))},{key:"boot",label:"Secure boot enabled",checked:firmware.secureBoot,change:v=>setFirmware(s=>({...s,secureBoot:v}))},{key:"debug",label:"Production debug interface locked",checked:firmware.debugInterfaceLocked,change:v=>setFirmware(s=>({...s,debugInterfaceLocked:v}))},{key:"secrets",label:"No embedded secrets in image",checked:!firmware.secretsInImage,change:v=>setFirmware(s=>({...s,secretsInImage:!v}))}])}
      </div>{score("FIRMWARE REVIEW",firmwareResult.status,firmwareResult.findings,firmwareResult.score)}
    </div>
    <div className="workbench-learning"><strong>Professional takeaway</strong><p>Review the threat model, collect evidence safely, minimize permissions, authenticate device relationships, verify firmware provenance and document remediation. A configuration checklist is not a substitute for authorized testing.</p></div>
  </div>;
}
