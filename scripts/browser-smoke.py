"""Run against the compiled, unauthenticated SPA on an ephemeral loopback port."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json, os, shutil, subprocess, threading, time, urllib.request, urllib.error

import sys
identity = "--identity" in sys.argv
root = Path("scripts/identity/dist" if identity else "apps/web/dist").resolve()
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

def press(key):
    command(session+"/actions",{"actions":[{"type":"key","id":"keyboard","actions":[
        {"type":"keyDown","value":key},{"type":"keyUp","value":key}]}]})

def run_public_check(session):
    return command(session+"/execute/sync",{"script":"return !document.querySelector('.cyro-launcher')","args":[]})

def check_navigation(width):
    tab, enter, escape = "\ue004", "\ue007", "\ue00c"
    press(tab)
    wait_for("document.activeElement.matches('.cb-skip')")
    if width < 761:
        press(tab)
        wait_for("document.activeElement.matches('.mobile-menu')")
        press(enter)
        wait_for("document.activeElement.matches('.cb-dismiss') && document.querySelector('.mobile-menu').getAttribute('aria-expanded')==='true'")
        press(tab)
        wait_for("document.activeElement.matches('#cb-drawer a')")
        press(escape)
        wait_for("document.activeElement.matches('.mobile-menu') && !document.querySelector('#cb-drawer').open")
        press(enter)
        wait_for("document.activeElement.matches('.cb-dismiss')")
    for _ in range(4):
        press(tab)
    wait_for("document.activeElement.getAttribute('href')==='/labs'")
    press(enter)
    wait_for("location.pathname==='/labs' && document.activeElement.id==='cb-content' && !document.querySelector('#cb-drawer').open")
    command(session+"/back",{})
    wait_for("location.pathname==='/academy' && document.body.innerText.includes('Batch B7')")
    command(session+"/refresh",{})
    wait_for("document.body.innerText.includes('Batch B7')")
    press(tab)
    wait_for("document.activeElement.matches('.cb-skip')")
    press(enter)
    wait_for("document.activeElement.id==='cb-content'")
    print("Passed keyboard navigation, history and skip link at",width)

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
    if identity:
        def run(script):
            return command(session+"/execute/sync",{"script":script,"args":[]})
        command(session+"/url",{"url":f"http://127.0.0.1:{server.server_port}/"})
        wait_for("window.authReady && document.querySelector('output').textContent==='loading'")
        assert run("return !document.querySelector('textarea')")
        run("window.switchIdentity('alice')")
        wait_for("document.querySelector('output').textContent==='alice'")
        run("""window.deliverOldSnapshot();
            document.querySelectorAll('details').forEach(d=>d.open=true);
            window.press = text => [...document.querySelectorAll('button')].find(b=>b.textContent.includes(text)).click();
            window.typeNote = el => {
                Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,'private-note');
                el.dispatchEvent(new Event('input',{bubbles:true}));
            };
            window.typeNote(document.querySelector('textarea'));""")
        for stage in range(3):
            wait_for(f"document.body.innerText.includes('Stage {stage+1} of 3')")
            run(f"""const expected=window.expected({stage});
                for(const box of document.querySelectorAll('input[type=checkbox]'))
                    if(expected.includes(box.parentElement.textContent.trim())) box.click();""")
            wait_for("document.querySelector('input[type=checkbox]:checked')")
            run("window.press('Check selection')")
            wait_for("document.body.innerText.includes('All records accounted for')")
            if stage < 2:
                run("window.press('Next stage')")
        run("window.typeNote(document.querySelector('fieldset textarea'));window.press('Load review queue')")
        wait_for("window.finishReview && document.querySelector('fieldset textarea').value==='private-note'")
        run("window.switchIdentity('alice')")
        wait_for("document.querySelector('fieldset textarea')?.value==='private-note'")
        run("window.switchIdentity('bob')")
        wait_for("document.querySelector('output').textContent==='bob'")
        run("window.finishReview()")
        time.sleep(.15)
        assert run("""return !document.querySelector('fieldset textarea, input:checked') &&
            !document.body.textContent.includes('private-review') &&
            document.querySelector('textarea').value==='' &&
            document.body.textContent.includes('Stage 1 of 3')""")
        run("document.querySelector('input[type=checkbox]').click();window.switchIdentity(null)")
        wait_for("document.querySelector('output').textContent==='guest'")
        assert run("return !document.querySelector('input:checked') && !document.body.textContent.includes('Load review queue')")
        print("Passed delayed session, same user, account switch, late review and sign-out checks")
        command(session+"/url",{"url":f"http://127.0.0.1:{server.server_port}/account?account"})
        wait_for("window.authReady")
        run("window.switchIdentity('alice')")
        wait_for("document.querySelector('.account-profile-form textarea')?.value==='private-profile'")
        run("""document.querySelector('details').open=true;
            [...document.querySelectorAll('button')].find(b=>b.textContent.includes('Load support inbox')).click()""")
        wait_for("document.querySelector('textarea[name=message]')")
        run("""const el=document.querySelector('textarea[name=message]');
            el.value='Private request about an inaccessible lesson';
            el.form.requestSubmit();""")
        wait_for("document.body.textContent.includes('Private request about')")
        run("""document.querySelectorAll('details').forEach(d=>d.open=true);
            [...document.querySelectorAll('button')].find(b=>b.textContent.includes('Load roster')).click()""")
        wait_for("document.querySelector('select[name=instructor]')")
        run("""const choice=document.querySelector('select[name=instructor]');
            choice.value='staff';choice.form.requestSubmit()""")
        wait_for("document.body.textContent.includes('Updated Learner B.')")
        run("window.switchIdentity('bob')")
        wait_for("document.querySelector('output').textContent==='bob'")
        assert run("""return document.querySelector('.account-profile-form textarea').value==='' &&
            !document.body.textContent.includes('Private request about') &&
            !document.body.textContent.includes('Learner B') &&
            !document.querySelector('textarea[name=message]')""")
        print("Passed private support submission and profile isolation")
        command(session+"/url",{"url":f"http://127.0.0.1:{server.server_port}/?tutor"})
        wait_for("window.authReady")
        run("window.switchIdentity('alice')")
        wait_for("document.querySelector('.cyro-launcher')")
        run("document.querySelector('.cyro-launcher').click()")
        wait_for("document.querySelector('#cyro-prompt')")
        run("""const field=document.querySelector('#cyro-prompt');
            Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(field,'private question');
            field.dispatchEvent(new Event('input',{bubbles:true}));""")
        run("document.querySelector('#cyro-prompt').form.requestSubmit()")
        wait_for("typeof window.fail==='function'")
        run("window.fail()")
        wait_for("document.querySelector('#cyro-prompt').value==='private question' && document.querySelector('.cyro-error')")
        assert run("return !document.body.textContent.includes('private upstream diagnostic')")
        run("window.reply=null;document.querySelector('#cyro-prompt').form.requestSubmit()")
        wait_for("typeof window.reply==='function'")
        run("window.switchIdentity('bob')")
        wait_for("window.tutorSignal.aborted && document.querySelector('output').textContent==='bob'")
        run("window.reply();document.querySelector('.cyro-launcher').click()")
        wait_for("document.querySelector('#cyro-prompt')")
        assert run("""return !document.body.textContent.includes('late private response') &&
            !document.body.textContent.includes('private question') && document.querySelector('#cyro-prompt').value===''""")
        print("Passed tutor retry, error privacy and account switch cancellation")
    for width in (() if identity else (1440,390)):
        command(session+"/goog/cdp/execute",{"cmd":"Emulation.setDeviceMetricsOverride",
            "params":{"width":width,"height":850,"deviceScaleFactor":1,"mobile":width<500}})
        command(session+"/url",{"url":f"http://127.0.0.1:{server.server_port}/academy"})
        wait_for("document.body.innerText.includes('Batch B7')")
        assert run_public_check(session)
        check_navigation(width)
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
