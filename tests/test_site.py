import os,subprocess,sys,time
from playwright.sync_api import sync_playwright
SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),".."); URL="http://localhost:8833/"
def chk(pg,v):
    pg.fill("#link",v); pg.click("#go"); pg.wait_for_selector("#go:not([disabled])"); return pg.inner_text("#out")
def msg(pg,v):
    pg.fill("#msgText",v); pg.click("#msgForm button"); pg.wait_for_selector("#msgOut h3"); return pg.inner_text("#msgOut h3")
def save(pg,v):
    pg.fill("#new",v); pg.click("#add"); pg.wait_for_function("document.querySelector('#note').textContent"); return pg.inner_text("#note")
T={}
def test(f): T[f.__name__]=f; return f
@test
def listed(pg): assert "Listed address" in chk(pg,"  HTTPS://WWW.HBL.COM/a?b=1 ")
@test
def lookalikes(pg):
    for v in ("darazz.example","hbl.com.verify.example","https://hbl.com@jazzcash-x.example"): assert "Likely a copy" in chk(pg,v),v
@test
def trailing_dot(pg): assert "Listed address" in chk(pg,"hbl.com.")
@test
def bad_input(pg):
    for v in ("hello","   ","http://","a b.com","<img src=x onerror=alert(1)>"): assert "full web address" in chk(pg,v),repr(v)
@test
def very_long(pg): assert chk(pg,"a"*5000+".example") and not pg.evaluate("document.documentElement.scrollWidth>innerWidth")
@test
def ip_xray(pg):
    chk(pg,"192.168.10.5"); assert pg.locator("#xray mark").count()==0 or pg.inner_text("#xray mark")=="192.168.10.5"
@test
def save_persist_duplicate_remove(pg):
    save(pg,"school.edu.pk"); save(pg,"school.edu.pk"); pg.reload(); assert pg.locator("#list li").count()==1
    pg.click("#list button"); pg.reload(); assert pg.locator("#list li").count()==0
@test
def save_refuses_copy(pg): assert "Not saved" in save(pg,"darazz.example")
@test
def save_refused_without_data(pg):
    pg.route("**/*.bin",lambda r:r.abort()); assert save(pg,"some-site.example")!="Saved."
@test
def recovers_after_failed_load(pg):
    pg.route("**/*.bin",lambda r:r.abort()); assert "did not load" in chk(pg,"wikipedia.org")
    pg.unroute("**/*.bin"); assert "popular" in chk(pg,"wikipedia.org")
@test
def history_search_sort_bookmark_clear(pg):
    chk(pg,"hbl.com"); chk(pg,"darazz.example")
    pg.fill("#find","zzz"); assert "No matching" in pg.inner_text("#rows"); pg.fill("#find","")
    pg.click("th button[data-k=host]"); assert "darazz" in pg.inner_text("#rows tr:first-child")
    pg.click("[aria-label='Bookmark hbl.com']"); pg.click("#clear"); pg.click("#clear"); pg.reload()
    assert pg.locator("#rows tr").count()==1 and "hbl.com" in pg.inner_text("#rows")
@test
def clear_confirm_resets(pg):
    chk(pg,"hbl.com"); pg.click("#clear"); pg.click("#link"); assert pg.inner_text("#clear")=="Clear history"
@test
def corrupt_storage(pg):
    pg.evaluate("localStorage.setItem('history','{bad');localStorage.setItem('saved','5')"); pg.reload()
    assert "could not be read" in pg.inner_text("#dashNote"); assert "Listed" in chk(pg,"hbl.com")
@test
def message_scam(pg): assert msg(pg,"Urgent! You won a prize at darazz.example")=="High risk"
@test
def message_no_false_alarm(pg): assert msg(pg,"I feel like coffee, let us spin by later").startswith("No clear")
@test
def theme_and_urdu_persist(pg):
    pg.click("#theme"); pg.click("#urdu"); pg.reload(); assert pg.get_attribute("html","data-theme")=="dark"
    chk(pg,"hbl.com"); pg.wait_for_selector("#out .ur"); pg.click("#urdu"); assert pg.locator("#out .ur").count()==0
@test
def share_uses_checked_link(pg):
    chk(pg,"hbl.com"); pg.evaluate("()=>{navigator.share=async d=>{window.shared=d.text}}"); pg.fill("#link","changed.example")
    pg.click("#out button"); assert "hbl.com" in pg.evaluate("window.shared")
@test
def quiz_wraps(pg):
    first=pg.inner_text("#question")
    for i in range(5): pg.click("[data-a=ok]")
    assert pg.inner_text("#question")==first
@test
def report_blank_blocked(pg):
    pg.evaluate("()=>{window.open=u=>{window.opened=u}}"); pg.fill("#site","   "); pg.click("#reportForm button")
    assert not pg.evaluate("window.opened")
@test
def nav_not_hidden_and_back(pg):
    pg.click("nav a[href='#saved']"); time.sleep(1)
    assert pg.locator("#saved h2").bounding_box()["y"]>=pg.locator("nav").bounding_box()["height"]-1
    pg.go_back(); assert not pg.url.endswith("#saved")
@test
def keyboard(pg):
    pg.keyboard.press("Tab"); pg.keyboard.press("Enter"); pg.keyboard.type("hbl.com"); pg.keyboard.press("Enter"); pg.wait_for_selector("#out strong")
@test
def responsive(pg):
    for w in (320,390,768,1024,1920):
        pg.set_viewport_size({"width":w,"height":800}); chk(pg,"hbl.com"); assert not pg.evaluate("document.documentElement.scrollWidth>innerWidth"),w
srv=subprocess.Popen([sys.executable,"-m","http.server","8833","-d",SITE],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
fails=0
try:
    with sync_playwright() as p:
        for engine in sys.argv[1:] or ["chromium"]:
            try: b=getattr(p,engine).launch()
            except Exception: print(engine,"NOT AVAILABLE"); continue
            for name,f in T.items():
                c=b.new_context(); pg=c.new_page(); pg.set_default_timeout(6000); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
                try:
                    pg.goto(URL); f(pg); assert not errs,errs
                except Exception as e: fails+=1; print("FAIL",engine,name,str(e).split("\n")[0][:90])
                c.close()
            b.close(); print(engine,"ran",len(T))
finally: srv.terminate(); print("failures",fails)
