"""Run against the compiled, unauthenticated SPA on an ephemeral loopback port."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json, os, shutil, subprocess, threading, time, urllib.request, urllib.error

root = Path("apps/web/dist").resolve()
assert (root / "index.html").is_file()
headers = json.loads(Path("vercel.json").read_text())["headers"][0]["headers"]

class SPA(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)

    def do_GET(self):
        if "text/html" in self.headers.get("Accept", ""):
            self.path = "/index.html"
        super().do_GET()

    def end_headers(self):
        for h in headers:
            self.send_header(h["key"], h["value"])
        super().end_headers()

    def log_message(self, *args):
        pass

def command(path, data=None, method=None):
    req = urllib.request.Request("http://127.0.0.1:9515"+path,
        data=None if data is None else json.dumps(data).encode(),
        headers={"Content-Type":"application/json"},method=method)
    try:
        with urllib.request.urlopen(req, timeout=35) as response:
            return json.load(response)["value"]
    except urllib.error.HTTPError as e:
        raise RuntimeError(e.read().decode()[:800]) from e

def wait_for(script):
    for _ in range(80):
        if command(session+"/execute/sync", {"script":"return "+script,"args":[]}):
            return
        time.sleep(.15)
    raise AssertionError("Page check timed out: "+script)

server = ThreadingHTTPServer(("127.0.0.1",0), SPA)
threading.Thread(target=server.serve_forever,daemon=True).start()
driver = subprocess.Popen([shutil.which("chromedriver") or os.path.join(os.environ["CHROMEWEBDRIVER"],"chromedriver"),"--port=9515"])
session = None
try:
    for _ in range(50):
        try:
            if command("/status")["ready"]:
                break
        except urllib.error.URLError:
            time.sleep(.1)
    caps = {"browserName":"chrome","goog:chromeOptions":{"args":["--headless=new","--disable-dev-shm-usage","--disable-background-networking"]},
            "goog:loggingPrefs":{"browser":"ALL"}}
    session = "/session/"+command("/session",{"capabilities":{"alwaysMatch":caps}})["sessionId"]
    for width in (1440,390):
        command(session+"/goog/cdp/execute",{"cmd":"Emulation.setDeviceMetricsOverride",
            "params":{"width":width,"height":850,"deviceScaleFactor":1,"mobile":width<500}})
        command(session+"/url",{"url":f"http://127.0.0.1:{server.server_port}/academy"})
        wait_for("document.body.innerText.includes('Batch B7')")
        wait_for("""(()=>{
          const panel = [...document.querySelectorAll('details')].find(d=>d.querySelector('summary')?.textContent.includes('Batch B7'));
          if (!panel) return false;
          if (!panel.open) panel.querySelector('summary').click();
          return panel.innerText.includes('Scope the cloud access');
        })()""")
        wait_for("""(()=>{
          const input=document.querySelector('input[inputmode="decimal"]');
          if (!input) return false;
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'18');
          input.dispatchEvent(new Event('input',{bubbles:true}));
          [...document.querySelectorAll('button')].find(b=>b.innerText==='Check calculation').click();
          return true;
        })()""")
        wait_for("document.body.innerText.includes('A3 confirms 18 reads')")
        command(session+"/refresh",{})
        wait_for("document.body.innerText.includes('Batch B7')")
        errors = [e["message"][:350] for e in command(session+"/log",{"type":"browser"})
                  if e["level"]=="SEVERE" and e["source"] in ("javascript","security")]
        assert not errors, errors
        print("Passed Academy deep link, interaction and refresh at",width)
finally:
    if session:
        command(session,method="DELETE")
    driver.terminate()
    server.shutdown()
