// Remember the analytics choice across the studio domain and its product site.
(() => {
  const id = "G-XTR64FEQYG", key = "tgs-analytics-v1";
  const studio = document.body.dataset.site === "studio";
  const site = studio ? "studio" : "glidepilot";
  const shared = ['tommygunstudio.com','glidepilot.tommygunstudio.com'].includes(location.hostname);
  const cookieDomain = shared ? 'tommygunstudio.com' : location.hostname;
  let active = false;
  const ui = document.createElement("aside");
  ui.className = "privacy-choice";
  ui.setAttribute("aria-label", "Analytics preferences");
  ui.innerHTML = '<span>Allow Google Analytics cookies on GlidePilot and Tommy Gun Studio to measure visits and clicks? <a href="'+(studio?'#privacy':'./#privacy')+'">Privacy</a></span><div><button type="button" value="no">Decline</button><button type="button" value="yes">Allow</button></div>';
  document.body.append(ui);
  function read(){
    try {
      const v = shared ? document.cookie.split('; ').find(c=>c.startsWith(key+'='))?.split('=')[1] : localStorage.getItem(key);
      return v==='yes'||v==='no'?v:null;
    } catch {return null}
  }
  window.dataLayer = window.dataLayer || [];
  function tag(){window.dataLayer.push(arguments)}
  window.trackSite = (name,params={}) => {
    if(active)tag('event',name,{site_name:site,...params});
  };
  function allow(){
    if(active || !["tommygunstudio.github.io","tommygunstudio.com","glidepilot.tommygunstudio.com"].includes(location.hostname))return;
    active = true;
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    const url = new URL(location.origin+location.pathname);
    for(const k of ['utm_source','utm_campaign','utm_medium','utm_content']){
      const v = new URL(location.href).searchParams.get(k);
      if(v && /^[a-z0-9_-]{1,60}$/i.test(v))url.searchParams.set(k,v)
    }
    tag('config',id,{page_location:url.href,page_referrer:document.referrer?new URL(document.referrer).origin:'',
      site_name:site,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:cookieDomain});
    const script=document.createElement('script');script.src='https://www.googletagmanager.com/gtag/js?id='+id;script.async=true;document.head.append(script);
    if(document.body.dataset.guide)trackSite('guide_view',{guide_name:document.body.dataset.guide});
  }
  function disable(){
    if(!active)return;
    active=false;window['ga-disable-'+id]=true;
    for(const c of document.cookie.split(';')){
      const k=c.split('=')[0].trim();
      if(/^_ga($|_)/.test(k))for(const d of ['', ';domain='+cookieDomain])document.cookie=k+'=;max-age=0;path=/'+d;
    }
    location.reload()
  }
  ui.hidden=!!read();
  if(read()==='yes')allow();
  ui.addEventListener('click',e=>{
    if(!e.target.matches('button'))return;
    const value=e.target.value;
    try{
      if(shared)document.cookie=key+'='+value+';Domain=tommygunstudio.com;Path=/;Max-Age=15552000;SameSite=Lax;Secure';
      else localStorage.setItem(key,value);
    }catch{}
    ui.hidden=true;
    if(value==='yes')allow(); else disable();
  });
  if(shared)window.addEventListener('pageshow',sync);
  if(shared)document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  function sync(){
    const choice=read();ui.hidden=!!choice;
    if(choice==='yes')allow();else disable()
  }
  window.addEventListener('storage',e=>{
    if(!shared && e.key===key){ui.hidden=!!e.newValue;if(e.newValue==='yes')allow();else disable()}
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-analytics],[data-event]');
    if(!el)return;
    if(el.hasAttribute('data-analytics')){ui.hidden=false;ui.querySelector('button').focus();return}
    trackSite(el.dataset.event,{item_name:el.dataset.item||site});
  });
  let scrolled=false;
  addEventListener('scroll',()=>{
    if(!scrolled && active && (scrollY+innerHeight)>=document.documentElement.scrollHeight*.9){
      trackSite('scroll',{percent_scrolled:90});scrolled=true
    }
  },{passive:true})
})();
