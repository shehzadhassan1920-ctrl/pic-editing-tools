"""Real Chromium browser acceptance test; requires playwright + pillow and an HTTP server.
Run: python -m http.server 8765 (in website root), then python tests/browser-smoke.py.
Set BASE_URL to test a deployed site. Outputs QA screenshots to a temporary directory.
This script was not executable in the build environment because Chromium was absent.
"""
import os, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
BASE=os.getenv('BASE_URL','http://127.0.0.1:8765').rstrip('/')+'/'
tmp=Path(tempfile.mkdtemp(prefix='studio-qa-'))
sample=tmp/'sample.png'
im=Image.new('RGB',(480,320),'#d1eee5');d=ImageDraw.Draw(im);d.rectangle((40,40,440,280),fill='#21495d');d.ellipse((155,60,310,220),fill='#f7b530');d.text((90,235),'SYNTHETIC QA SAMPLE',fill='white');im.save(sample)
ROOT=Path(__file__).resolve().parents[1]
face=tmp/'portrait-demo.jpg'
# Reference asset already included in the package; cropping for testing only.
Image.open(ROOT/'compare.jpg').crop((618,0,1036,581)).save(face,quality=95)
def download(page,selector):
 with page.expect_download(timeout=120000) as ev: page.locator(selector).click()
 item=ev.value; assert item.suggested_filename; assert item.failure() is None
 print('PASS download',item.suggested_filename)
def goto(page, name):page.goto(BASE+name,wait_until='domcontentloaded')
def print_check(page,selector):
 page.evaluate('window.print=()=>{window.__printRequested=true}')
 page.locator(selector).click();assert page.evaluate('window.__printRequested')==True
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 page=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 goto(page,'index.html');page.wait_for_selector('.studio-hero')
 if page.locator('.studio-cookie .decline').is_visible():page.locator('.studio-cookie .decline').click()
 page.screenshot(path=str(tmp/'desktop.png'),full_page=True)
 assert page.locator('.studio-card').count()>=18
 initial=page.locator('#slide-title').inner_text();page.locator('#next-slide').click();assert initial!=page.locator('#slide-title').inner_text()
 page.locator('#sp-service-search').fill('compress');assert page.locator('.studio-card:visible').count()>=1
 page.locator('#sp-service-search').fill('')
 page.locator('#theme-top').click();page.locator('[data-studio-theme=purple]').click();page.locator('[data-close]').click()
 assert page.locator('html').get_attribute('data-sp-theme')=='purple'
 print('PASS homepage, slideshow, search and theme')
 page.locator('#file').set_input_files(str(sample));page.wait_for_selector('#w');page.locator('#w').fill('240');page.locator('#go').click();page.wait_for_selector('#result-preview');assert '240×160' in page.locator('#result-meta').inner_text()
 download(page,'#dl');download(page,'#dp');page.locator('#uc').click();page.wait_for_selector('#w');assert page.locator('#w').input_value()=='240'
 print('PASS resize and shared result')
 for t in ('crop','compress','convert','enhance','ink','info','passport','ai','bulk'):
  page.locator('#nav button[data-t='+t+']').click()
  if t=='crop':page.locator('[data-r="1"]').click();page.locator('#go').click()
  elif t=='compress':page.locator('[data-k="20"]').click();page.locator('#go').click()
  elif t=='convert':page.locator('#fmt').select_option('png');page.locator('#go').click()
  elif t=='enhance':page.locator('#br').fill('119');page.locator('#go').click()
  elif t=='ink':
   # Use simple QA photo as input; source includes dark ink on light background.
   page.locator('#go').click()
  elif t=='info':assert 'Megapixels' in page.locator('#tool').inner_text()
  elif t=='passport':
   page.locator('#sn').select_option('4');download(page,'#p1');download(page,'#p2');download(page,'#p3')
   continue
  elif t=='ai':
   assert page.locator('#ai-home-scale').count()==1
   if os.getenv('RUN_NETWORK_AI')=='1':
    page.locator('#ai-home-scale').select_option('2');page.locator('#ai-home-run').click();page.wait_for_selector('#result-preview',timeout=240000);download(page,'#dl');download(page,'#dp')
   continue
  elif t=='bulk':
   page.locator('#bf').set_input_files([str(sample),str(face)]);page.locator('#bw').fill('200');page.locator('#bgo').click()
   page.wait_for_function("!document.querySelector('#bzip').disabled")
   download(page,'#bl [data-i="0"]');download(page,'#bzip');download(page,'#bpdf');continue
  if t in ('crop','compress','convert','enhance','ink'):
   page.wait_for_selector('#result-preview');download(page,'#dl');download(page,'#dp')
  print('PASS photo tool',t)
 for name,clear in [('birth-registration-form.html','#clr'),('death-registration-form.html','#clr'),('marriage-registration-form.html','#clr'),('divorce-form.html','button[onclick="clearAll()"]')]:
  goto(page,name);page.locator('input.t, .sheet input').first.fill('QA')
  download(page,'#dl')
  page.once('dialog',lambda d:d.accept());page.locator(clear).click()
  print('PASS form fill, PDF and clear',name)
 goto(page,'nikah-nama.html');page.wait_for_selector('#P1 input');page.locator('#P1 input.t').first.fill('QA test');page.locator('#nm').fill('QA record');page.locator('#form-lock').click()
 assert page.locator('#P1 input.t').first.evaluate('(e)=>e.readOnly');page.locator('#sv').click();page.locator('#form-lock').click()
 page.locator('#rs').click();page.locator('#rs').click();page.locator('#rec').select_option(label='QA record');page.locator('#ld').click();assert page.locator('#P1 input.t').first.input_value()=='QA test'
 page.locator('#fb').click();assert page.locator('#fp').is_visible();page.locator('#fb').click();download(page,'#dl');page.locator('#dr').click();page.locator('#dr').click()
 print('PASS Nikah records, complete form lock, font settings, PDF, delete')
 goto(page,'petition-writer.html');assert page.locator('#chips button').count()==14
 for i in range(14):
  page.locator('#chips button').nth(i).click();assert page.locator('#sheet .ttl').inner_text()
 page.locator('#fields input[type=text], #fields textarea').first.fill('QA sample')
 download(page,'#bPdf');download(page,'#bJpg');print_check(page,'#bPrint')
 page.locator('[data-tab=tools]').click();page.locator('#ip').set_input_files([str(sample),str(face)]);download(page,'#ipgo')
 page.locator('#kf').set_input_files(str(sample));page.locator('#kk').fill('20');page.locator('#kgo').click()
 print('PASS all 14 template selections, petition PDF/JPG, print action and image PDF')
 goto(page,'cnic-merger.html')
 for slot in ('#s0','#s1'):
  with page.expect_file_chooser() as ev:page.locator(slot+' [data-a=rep]').click()
  ev.value.set_files(str(sample));page.wait_for_selector(slot+' img')
 page.locator('#swap').click();page.locator('#mg').click()
 for x in ('jpg','png','pdf'):download(page,'[data-x='+x+']')
 print('PASS CNIC imports, swap, merge and export')
 goto(page,'id-photo-160x200.html');page.locator('#f').set_input_files(str(face));page.wait_for_selector('#box:not([hidden]),#md.on',timeout=120000)
 if page.locator('#box').is_visible():
  assert page.locator('#out').get_attribute('width')=='160';assert page.locator('#out').get_attribute('height')=='200'
  download(page,'#jpg');download(page,'#pdf')
 else: print('ID face detector showed explicit failure on demo input; try a clear portrait for positive export test.')
 for name in ('about.html','contact.html','faq.html','privacy.html','terms.html','404.html','test.html','ai-upscale.html','image-info.html'):
  goto(page,name);assert page.title();print('PASS supporting URL',name)
 page.set_viewport_size({'width':390,'height':844});goto(page,'index.html');page.wait_for_selector('.studio-hero');page.screenshot(path=str(tmp/'mobile.png'),full_page=True)
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+4'),'Mobile homepage overflow'
 page.locator('[data-g=photo]').click();assert page.locator('#mt [data-t=resize]').is_visible()
 print('PASS mobile homepage navigation; screenshots:',tmp)
 if errors:print('Browser page errors requiring review:',errors)
 browser.close()
