"use strict";

const LOCALSTORAGE_KEY = "color-scheme";
const LIGHT_CLASS = "light";
let mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

// true means "dark scheme", false means "light scheme". Ugly, bit simple.
function storedToBool(s) {
    if (s === "dark") {
	return true;
    } else if (s === "light") {
	return false;
    } else {
	return null;
    }
}

function ensureScheme(desiredScheme) {
    let osScheme = mediaQuery.matches;

    // Only store the preference if it's not the same as the OS one.
    if (desiredScheme === osScheme) {
	localStorage.removeItem(LOCALSTORAGE_KEY);
    } else {
	localStorage.setItem(LOCALSTORAGE_KEY, desiredScheme ? "dark" : "light");
    }

    if (desiredScheme) {
	document.documentElement.classList.remove(LIGHT_CLASS);
    } else {
	document.documentElement.classList.add(LIGHT_CLASS);
    }
}

function initDarkMode() {
    let storedScheme = storedToBool(localStorage.getItem(LOCALSTORAGE_KEY));
    let osScheme = mediaQuery.matches;

    // When the class of the document element is changed from a script running in the <HEAD>
    // element, no CSS transition defined on the changed properties takes place.
    ensureScheme(storedScheme === null ? osScheme : storedScheme);
    mediaQuery.addEventListener("change", osDarkModeChanged);
}

function osDarkModeChanged(query) {
    let osScheme = query.matches;
    let pageScheme = !document.documentElement.classList.contains(LIGHT_CLASS);

    // If the current preference is the same as that of the OS, we assume that the user also wants
    // to change the color scheme of the web page. If not, we assume that they consciously overrode
    // the OS and we don't change anything.
    if (pageScheme != osScheme) {
	ensureScheme(!pageScheme);
    }
}

function toggleDarkMode() {
    // The easiest is to decide based on the current color scheme.
    let currentScheme = !document.documentElement.classList.contains(LIGHT_CLASS);
    ensureScheme(!currentScheme);
}

// Doing this in an onload handler would let the initial color appear for a
// split second.
initDarkMode();


document.addEventListener('DOMContentLoaded', () => {
 const old=document.querySelector('nav.nav')
 if(!old || !old.querySelector('li a')) return
 const nav=document.createElement('nav')
 nav.className='glass-nav'
 nav.setAttribute('aria-label','主导航')
 const links=[...old.querySelectorAll('li a')]
 const home=links[0],toggle=document.createElement('button')
 toggle.type='button'
 toggle.textContent='◐'
 toggle.setAttribute('aria-label','切换明暗模式')
 toggle.onclick=toggleDarkMode
 nav.append(...links,toggle)
 old.replaceWith(nav)
 document.getElementById('darkModeToggle')?.remove()
 document.body.classList.add('glass-ready')
 const path=location.pathname
 const active=links.find(a=>a.pathname!=='/' && path.startsWith(a.pathname))||home
 active.setAttribute('aria-current','location')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let min=0,max=0,x=0,target=0,v=0,frame=0,w=0
 function draw(){
   v=(v+(target-x)*.19)*.66
   x+=v
   const done=reduce.matches||Math.abs(target-x)+Math.abs(v)<.12
   if(done){x=target;v=0}
   const left=Math.max(min,Math.min(max,x))-w/2
   nav.style.setProperty('--x',left+'px')
   nav.style.setProperty('--s',1+Math.min(.26,Math.abs(v)/95,(Math.min(left,nav.clientWidth-left-w)-3)*2/w))
   nav.style.setProperty('--l',Math.max(12,Math.min(88,50+(target-x)*.6))+'%')
   frame=done?0:requestAnimationFrame(draw)
 }
 function move(center,snap=false){
   min=home.offsetLeft+home.offsetWidth/2
   max=toggle.offsetLeft+toggle.offsetWidth/2
   w=Math.min(home.offsetWidth,toggle.offsetWidth+10)
   nav.style.setProperty('--w',w+'px')
   target=Math.max(min,Math.min(center,max))
   if(snap){x=target;v=0}
   if(!frame)draw()
 }
 function restore(snap=false){
   const el=nav.querySelector(':focus-visible')||active
   move(el.offsetLeft+el.offsetWidth/2,snap)
 }
 function follow(e){move(e.clientX-nav.getBoundingClientRect().left-nav.clientLeft)}
 nav.onpointermove=e=>{if(e.pointerType!=='touch')follow(e)}
 nav.onpointerdown=follow
 nav.onpointerleave=nav.onpointercancel=()=>restore()
 nav.onfocusin=nav.onfocusout=()=>requestAnimationFrame(()=>restore())
 new ResizeObserver(()=>restore(true)).observe(nav)
 restore(true)
 const post=document.querySelector('main .post')
 const title=post?.querySelector('.post-title')
 const story=title && path.startsWith('/posts/')
 if(story || path==='/' || path==='/index.html'){
   const hero=document.createElement('header'),inner=document.createElement('div')
   hero.className='blog-hero'
   if(story){
     hero.classList.add('story')
     inner.append(title)
     const date=post.querySelector('.post-info time')
     if(date) inner.append('Steven Zeng　 ·　 ',date)
     const info=post.querySelector('.post-info')
     if(info && !info.textContent.trim()) info.remove()
     post.querySelector(':scope > .post-line')?.remove()
     while(post.firstElementChild?.tagName==='BR') post.firstElementChild.remove()
   }else{
     inner.innerHTML='<h1>Steven Zeng</h1>游戏人的自留地'
   }
   hero.append(inner)
   nav.after(hero)
   document.body.classList.add('has-hero')
 }
 if(!story) return
 function progress(){
   const total=document.documentElement.scrollHeight-innerHeight
   nav.style.setProperty('--progress',Math.min(92,92*scrollY/Math.max(1,total))+'%')
 }
 addEventListener('scroll',progress,{passive:true})
 addEventListener('load',progress)
 progress()
 if(path.includes('/starfieldchinese')){
   const quick=document.createElement('aside')
   quick.className='quick'
   quick.innerHTML='<strong>快速解法</strong><br>在 Starfield.ini 的 [General] 下加入 <code>sLanguage=zhhans</code>，保存后重启游戏。'
   post.prepend(quick)
 }
 for(const code of post.querySelectorAll('pre > code, .quick code')){
   if(code.closest('.lntd:first-child')) continue
   const button=document.createElement('button')
   button.className='copy-snippet'
   button.textContent='复制'
   button.onclick=async()=>{
     try{await navigator.clipboard.writeText(code.textContent);button.textContent='已复制'}
     catch{getSelection().selectAllChildren(code);button.textContent='请手动复制'}
     setTimeout(()=>button.textContent='复制',1800)
   }
   ;(code.closest('pre')||code).after(button)
 }
 const box=document.createElement('dialog')
 if(!box.showModal) return
 box.className='glass-photo'
 box.setAttribute('aria-label','点击或按 Esc 关闭图片')
 box.onclick=()=>box.close()
 document.body.append(box)
 for(const img of post.querySelectorAll('img:not(.emoji)')){
   if(img.closest('a,button')) continue
   img.classList.add('zoomable')
   img.tabIndex=0
   img.setAttribute('role','button')
   img.onclick=()=>{
     const full=new Image()
     full.alt=img.alt
     full.src=img.currentSrc||img.src
     box.replaceChildren(full)
     box.showModal()
   }
   img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}}
 }
})
