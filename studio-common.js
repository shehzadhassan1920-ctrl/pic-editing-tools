/* Persistent settings + explicit-consent third-party assistant. No private keys. */
(() => {
 const key='shehzad_pic_theme',cookieKey='shehzad_consent_v1';
 const themes=[['white','Modern White','#087f72'],['royal','Royal Blue Pro','#1a64c7'],['purple','Purple Premium','#7549bc'],['neon','Neon Dark Pro','#05c9ff'],['cyber','Cyber Pro','#38e3b8']];
 const get=(k,f)=>{try{return localStorage.getItem(k)||f}catch{return f}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 function apply(v){if(!themes.some(t=>t[0]===v))v='white';document.documentElement.dataset.spTheme=v;set(key,v);document.querySelectorAll('[data-studio-theme]').forEach(b=>{b.classList.toggle('active',b.dataset.studioTheme===v);b.setAttribute('aria-pressed',String(b.dataset.studioTheme===v))})}
 apply(get(key,'white'));let themeDialog,consent,assistantDialog;
 function open(){if(!themeDialog)return;themeDialog.hidden=false;themeDialog.querySelector('button').focus()}
 function close(){if(themeDialog)themeDialog.hidden=true}
 window.ShehzadThemes={open,close,apply};
 let analyticsStarted=false;
 function analytics(){if(analyticsStarted||document.body.dataset.page!=='home'||get(cookieKey,'unset')!=='granted')return;
  // Load visit analytics only after an affirmative choice. No data from document fields.
  analyticsStarted=true;window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
  const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id=GTM-WMHRXLWP';document.head.appendChild(script);
 }
 window.openCookieSettings=()=>{if(consent)consent.hidden=false};
 function cookie(v){set(cookieKey,v);consent.hidden=true;if(v==='granted')analytics();else if(analyticsStarted)location.reload()}
 function scriptLoad(src){return new Promise((resolve,reject)=>{const t=document.createElement('script');t.src=src;t.async=true;t.onload=resolve;t.onerror=()=>{t.remove();reject(Error('Chat service could not load. Check your internet connection.'))};document.head.appendChild(t);setTimeout(()=>reject(Error('Chat service timed out. Please try again.')),25000)})}
 let loading=false,loaded=false;
 async function chat(){if(loaded){try{window.botpress?.open()}catch{}return}assistantDialog.hidden=false}
 function setup(){
  const page=document.body.dataset.page||'standalone';
  if(document.body.classList.contains('studio-standalone')){
   const head=document.createElement('div');head.className='standalone-head';head.innerHTML='<a href="index.html"><span class="brandmark">S</span> Shehzad Studio</a><div><button type="button" id="stand-theme">◐ Theme</button> <a href="index.html#all-tools" style="display:inline-block;font-size:13px;margin-left:7px">All tools ↗</a></div>';document.body.prepend(head);head.querySelector('button').onclick=open;
  }
  themeDialog=document.createElement('div');themeDialog.className='studio-dialog';themeDialog.hidden=true;themeDialog.setAttribute('role','dialog');themeDialog.setAttribute('aria-modal','true');themeDialog.setAttribute('aria-label','Choose website theme');
  themeDialog.innerHTML='<div class="studio-dialog-inner"><h2>Choose your theme</h2><p>Your choice is saved on this device.</p><div class="theme-list">'+themes.map(t=>'<button data-studio-theme="'+t[0]+'" type="button"><span class="swatch" style="--sw:'+t[2]+'"></span>'+t[1]+'</button>').join('')+'</div><button type="button" data-close style="margin-top:14px">Close</button></div>';
  document.body.append(themeDialog);themeDialog.onclick=e=>{let b=e.target.closest('[data-studio-theme]');if(b)apply(b.dataset.studioTheme);if(e.target===themeDialog||e.target.closest('[data-close]'))close()};apply(get(key,'white'));
  const footer=document.createElement('footer');footer.className='studio-footer';footer.innerHTML='<div class="footer-links"><a href="index.html">Home</a><a href="about.html">About</a><a href="faq.html">FAQ</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms & legal disclaimer</a><button type="button" id="cookie-settings">Cookie settings</button><a href="https://wa.me/923356344646" target="_blank" rel="noopener">WhatsApp</a><a href="tel:+923414006433">Telephone</a></div><p>Independent document preparation tools. Not an official government website and not affiliated with NADRA or any government department. Verify current requirements with the relevant authority.</p><p>© Shehzad Edit Pics · Shehzad Studio</p>';document.body.append(footer);footer.querySelector('#cookie-settings').onclick=window.openCookieSettings;
  consent=document.createElement('section');consent.className='studio-cookie';consent.setAttribute('role','dialog');consent.setAttribute('aria-label','Cookie settings');consent.innerHTML='<h2>Cookie preferences</h2><p>Local settings are needed for theme and tool preferences. Optional homepage analytics are enabled only if you accept. <a href="privacy.html">Privacy policy</a></p><div class="cookie-actions"><button type="button" class="decline">Reject analytics</button><button type="button" class="accept">Accept</button></div>';consent.hidden=get(cookieKey,'unset')!=='unset';document.body.append(consent);consent.querySelector('.decline').onclick=()=>cookie('denied');consent.querySelector('.accept').onclick=()=>cookie('granted');analytics();
  if(page==='home'||page==='chat-test'||document.body.classList.contains('studio-app')){
   const btn=document.createElement('button');btn.type='button';btn.className='studio-chat';btn.textContent='💬 Chat assistant';btn.setAttribute('aria-label','Open third-party chat assistant');document.body.append(btn);btn.onclick=chat;
   assistantDialog=document.createElement('div');assistantDialog.hidden=true;assistantDialog.className='studio-dialog';assistantDialog.setAttribute('role','dialog');assistantDialog.setAttribute('aria-label','External chat assistant');assistantDialog.innerHTML='<div class="studio-dialog-inner"><h2>Chat assistant</h2><p>This opens the original Botpress chat service. Your chat messages are handled by that provider. Do not share photos, CNIC numbers or other private information.</p><div class="row"><button type="button" id="start-chat">Connect to Botpress</button><button type="button" id="close-chat">Cancel</button></div><p role="status" id="chat-status"></p><a href="contact.html">Contact the site owner</a></div>';document.body.append(assistantDialog);
   assistantDialog.querySelector('#close-chat').onclick=()=>assistantDialog.hidden=true;
   assistantDialog.querySelector('#start-chat').onclick=async e=>{if(loading)return;loading=true;e.target.disabled=true;const status=assistantDialog.querySelector('#chat-status');status.textContent='Connecting to the third-party service…';try{await scriptLoad('https://cdn.botpress.cloud/webchat/v3.7/inject.js');await scriptLoad('https://files.bpcontent.cloud/2026/12/03/04/20261203040433-FTGMKKOS.js');loaded=true;assistantDialog.hidden=true;try{window.botpress?.open()}catch{}status.textContent='Chat integration loaded.'}catch(err){status.textContent=err.message+' Use the contact page instead.'}finally{loading=false;e.target.disabled=false}};
  }
  addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(assistantDialog)assistantDialog.hidden=true}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
