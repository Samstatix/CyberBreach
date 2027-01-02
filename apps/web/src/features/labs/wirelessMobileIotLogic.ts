/**
 * Phase 40 wireless, mobile and IoT exercises use fictional configuration records.
 * No radio interfaces, devices, APKs, firmware images or networks are accessed.
 */
export type WifiProfile = { encryption: "WPA3" | "WPA2" | "WEP" | "Open"; wpsEnabled: boolean; adminPasswordChanged: boolean; firmwareCurrent: boolean; guestIsolated: boolean };
export function assessWifiProfile(profile: WifiProfile) {
  const findings: string[] = [];
  if (profile.encryption === "Open" || profile.encryption === "WEP") findings.push("Weak or absent wireless encryption exposes traffic and access.");
  else if (profile.encryption === "WPA2") findings.push("WPA2 can be acceptable when configured strongly; prefer WPA3 where supported.");
  if (profile.wpsEnabled) findings.push("WPS increases exposure; disable it unless there is a justified, controlled need.");
  if (!profile.adminPasswordChanged) findings.push("Default router administrator credentials remain in use.");
  if (!profile.firmwareCurrent) findings.push("Router firmware is outdated and may miss security fixes.");
  if (!profile.guestIsolated) findings.push("Guest devices are not isolated from trusted internal devices.");
  return { findings, score: Math.max(0, 5 - findings.length), status: findings.length === 0 ? "HARDENED" : findings.length >= 3 ? "HIGH RISK" : "REVIEW REQUIRED" };
}

export type MobileAppProfile = { permissions: string[]; exportedComponents: number; cleartextTraffic: boolean; backupsEnabled: boolean; debuggable: boolean };
const sensitivePermissions = ["READ_SMS", "RECEIVE_SMS", "READ_CONTACTS", "ACCESS_FINE_LOCATION", "RECORD_AUDIO", "CAMERA"];
export function assessMobileApp(profile: MobileAppProfile) {
  const findings: string[] = [];
  const unnecessary = profile.permissions.filter(permission => sensitivePermissions.includes(permission));
  if (unnecessary.length) findings.push(`Review sensitive permissions: ${unnecessary.join(", ")}. Request only what the feature needs.`);
  if (profile.exportedComponents > 0) findings.push(`${profile.exportedComponents} exported component(s) require explicit access-control review.`);
  if (profile.cleartextTraffic) findings.push("Cleartext traffic is enabled; require modern TLS for network communication.");
  if (profile.backupsEnabled) findings.push("Review backup rules so sensitive app data is not unintentionally exported.");
  if (profile.debuggable) findings.push("A debuggable release build exposes unnecessary diagnostic capability.");
  return { findings, score: Math.max(0, 5 - findings.length), status: findings.length === 0 ? "HARDENED" : findings.length >= 3 ? "HIGH RISK" : "REVIEW REQUIRED" };
}

export type BleProfile = { pairing: "Just Works" | "Passkey" | "Numeric comparison"; bonding: boolean; legacyPairing: boolean; sensitiveData: boolean };
export function assessBlePairing(profile: BleProfile) {
  const findings: string[] = [];
  if (profile.pairing === "Just Works" && profile.sensitiveData) findings.push("Just Works has no MITM protection; do not use it for sensitive-data pairing.");
  if (!profile.bonding) findings.push("The devices do not retain an authenticated bond; review reconnection security.");
  if (profile.legacyPairing) findings.push("Legacy pairing is enabled; prefer Secure Connections where supported.");
  if (profile.sensitiveData && profile.pairing === "Just Works") findings.push("Use authenticated pairing such as passkey entry or numeric comparison for sensitive exchanges.");
  return { findings: [...new Set(findings)], status: findings.length === 0 ? "LOWER RISK CONFIGURATION" : "REVIEW REQUIRED" };
}

export type FirmwareProfile = { versionCurrent: boolean; signatureVerified: boolean; secureBoot: boolean; debugInterfaceLocked: boolean; secretsInImage: boolean };
export function assessFirmware(profile: FirmwareProfile) {
  const findings: string[] = [];
  if (!profile.versionCurrent) findings.push("Firmware is behind the approved version baseline.");
  if (!profile.signatureVerified) findings.push("Firmware authenticity is not verified before installation.");
  if (!profile.secureBoot) findings.push("Secure boot is disabled; unauthorized images may be able to run.");
  if (!profile.debugInterfaceLocked) findings.push("Production debug interfaces are not disabled or access-controlled.");
  if (profile.secretsInImage) findings.push("Embedded credentials or keys were found in the training image metadata.");
  return { findings, score: Math.max(0, 5 - findings.length), status: findings.length === 0 ? "HARDENED" : findings.length >= 3 ? "HIGH RISK" : "REVIEW REQUIRED" };
}
