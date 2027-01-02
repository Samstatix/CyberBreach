import { describe, expect, it } from "vitest";
import { assessSessionCookie, escapeHtmlForDisplay, simulateSqlLogin, simulateWebRequest } from "./webSecurityLabLogic";

describe("fixed-data web security training simulations", () => {
  it("demonstrates BOLA and server-side object authorization", () => {
    expect(simulateWebRequest("GET", "/api/invoices/INV-204", "maya", "vulnerable").status).toBe(200);
    expect(simulateWebRequest("GET", "/api/invoices/INV-204", "maya", "secure").status).toBe(403);
    expect(simulateWebRequest("GET", "/api/invoices/INV-101", "maya", "secure").status).toBe(200);
    expect(simulateWebRequest("GET", "/api/invoices/INV-999", "maya", "secure").status).toBe(404);
  });

  it("limits the request inspector to known GET routes and authenticated sessions", () => {
    expect(simulateWebRequest("POST", "/api/profile", "maya", "secure").status).toBe(404);
    expect(simulateWebRequest("GET", "/admin", "maya", "secure").status).toBe(404);
    expect(simulateWebRequest("GET", "/api/profile", "", "secure").status).toBe(403);
  });

  it("shows a toy SQL injection effect only in vulnerable mode", () => {
    const payload = "' OR '1'='1";
    expect(simulateSqlLogin(payload, "anything", "vulnerable").principal).toBe("admin");
    expect(simulateSqlLogin(payload, "anything", "secure").authenticated).toBe(false);
    expect(simulateSqlLogin("maya", "training-only-password", "secure").authenticated).toBe(true);
  });

  it("flags weak session-cookie settings", () => {
    expect(assessSessionCookie({ httpOnly: false, secure: false, sameSite: "None" })).toHaveLength(4);
    expect(assessSessionCookie({ httpOnly: true, secure: true, sameSite: "Lax" })).toHaveLength(1);
  });

  it("escapes markup characters for safe source display", () => {
    expect(escapeHtmlForDisplay("<img src=x onerror=alert(1)>")).toBe("&lt;img src=x onerror=alert(1)&gt;");
  });
});
