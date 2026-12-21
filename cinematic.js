import{gsap}from'gsap';import{ScrollTrigger}from'gsap/ScrollTrigger';import'./cinematic.css';
import interiorPano1 from'./assets/era/interior-panorama-1.webp';import interiorPano2 from'./assets/era/interior-panorama-2.webp';import interiorPano3 from'./assets/era/interior-panorama-3.webp';
gsap.registerPlugin(ScrollTrigger);

const main=document.querySelector('main');
const hero=document.querySelector('.hero');
const keepHeroChromeWhite=()=>{
  if(hero&&window.scrollY<hero.offsetHeight*.88){
    document.documentElement.style.setProperty('--chrome','#f8f6ef');
  }
};
addEventListener('scroll',keepHeroChromeWhite,{passive:true});
keepHeroChromeWhite();
const homes=document.querySelector('.homes');
const pool=document.querySelector('.pool');
const interiors=document.querySelector('.interiors');
pool.id='pool';pool.classList.add('reference-pool');interiors.id='interiors';

const aerial=document.createElement('section');
aerial.className='aerial-location';
aerial.innerHTML=`<div class="sticky"><img src="/assets/era/master-plan.webp" alt="Aerial view of the New Golden Mile"><div class="aerial-shade"></div><p>Between Marbella and Estepona</p><h2>Real-life<br>location</h2><a href="#homes">Discover the residences</a></div>`;
main.insertBefore(aerial,homes);
const setAerialChrome=active=>document.documentElement.style.setProperty('--chrome',active?'#f8f6ef':'#111c3b');
let aerialChromeActive=false;
const syncAerialChrome=()=>{const r=aerial.getBoundingClientRect();const active=r.top<=innerHeight*.35&&r.bottom>=innerHeight*.35;if(active)setAerialChrome(true);else if(aerialChromeActive)setAerialChrome(false);aerialChromeActive=active};
addEventListener('scroll',syncAerialChrome,{passive:true});
addEventListener('load',()=>setTimeout(syncAerialChrome,240));

pool.innerHTML=`<div class="sticky reference-pool-stage"><img src="/assets/era/pool.webp" alt="Solenne Residences pool and gardens"><div class="pool-copy"><span class="pool-quote-mark">“</span><blockquote>Instead of corridors, walking paths connect the apartments — making Solenne Residences feel closer to a group of private homes than a standard apartment building.</blockquote><small>Architecture team<br>Solenne Residences</small></div></div>`;

interiors.innerHTML=`<div class="sticky cinematic-interiors"><h2>Interiors</h2><div class="interior-frame"><img src="${interiorPano1}" loading="lazy" decoding="async" alt="Living room with panoramic terrace doors"><div class="interior-curtain"></div></div><div class="interior-pager"><button type="button" aria-label="Previous interior">‹</button><b>1</b><i></i><span>3</span><button type="button" aria-label="Next interior">›</button></div><p>Every detail was selected to create homes that feel elegant, intuitive and effortless to live in.</p></div>`;

const interiorImages=[{src:interiorPano1,alt:'Living room with panoramic terrace doors'},{src:interiorPano2,alt:'Warm contemporary Solenne Residences interior'},{src:interiorPano3,alt:'Open-plan kitchen and dining space'}];let interiorIndex=0;
const interiorImg=interiors.querySelector('.interior-frame img');
function setInterior(index){interiorIndex=(index+interiorImages.length)%interiorImages.length;const next=interiorImages[interiorIndex];gsap.timeline().to(interiorImg,{clipPath:'inset(0 0 100% 0)',scale:1.06,duration:.45,ease:'power3.inOut'}).set(interiorImg,{attr:{src:next.src,alt:next.alt},clipPath:'inset(100% 0 0 0)'}).to(interiorImg,{clipPath:'inset(0%)',scale:1,duration:.55,ease:'power3.inOut'});interiors.querySelector('.interior-pager b').textContent=interiorIndex+1}
const interiorButtons=interiors.querySelectorAll('.interior-pager button');interiorButtons[0].addEventListener('click',()=>setInterior(interiorIndex-1));interiorButtons[1].addEventListener('click',()=>setInterior(interiorIndex+1));

const footer=document.createElement('section');footer.className='era-footer';footer.id='contact';footer.innerHTML=`<div class="footer-mark">✣</div><a href="tel:+34655408648">+34 (655) 408-648</a><p>Sales office<br>Avenida Litoral, 29680<br>Estepona, Málaga, Spain</p><div class="footer-bottom"><span>Solenne Residences.<br>©2026 All rights reserved</span><span><a href="/privacy.html">Privacy policy</a>, <a href="/terms.html">Terms of use</a></span></div>`;main.append(footer);

const poolTl=gsap.timeline({scrollTrigger:{trigger:pool,start:'top bottom',end:'bottom bottom',scrub:.42}});
poolTl.fromTo('.reference-pool-stage>img',{scale:1.015,objectPosition:'center 55%'},{scale:1.055,objectPosition:'center 100%',duration:1,ease:'none'},0).from('.pool-copy blockquote',{y:100,autoAlpha:0,clipPath:'inset(0 0 100% 0)',duration:.34,ease:'power2.out'},.3).from('.pool-quote-mark',{y:48,autoAlpha:0,duration:.2},.31).from('.pool-copy small',{y:30,autoAlpha:0,duration:.2},.53).to('.pool-copy',{yPercent:-10,duration:.35,ease:'none'},.65);
ScrollTrigger.create({trigger:pool,start:'top 48%',end:'bottom 48%',onToggle:self=>document.body.classList.toggle('pool-active',self.isActive)});

gsap.timeline({scrollTrigger:{trigger:aerial,start:'top top',end:'bottom bottom',scrub:.6}}).fromTo('.aerial-location img',{scale:.86,clipPath:'inset(10% 12%)'},{scale:1.12,clipPath:'inset(0%)',duration:1,ease:'none'}).from('.aerial-location h2,.aerial-location p,.aerial-location a',{y:45,autoAlpha:0,stagger:.08,duration:.28},.18).to('.aerial-location h2,.aerial-location p,.aerial-location a',{y:-50,autoAlpha:0,duration:.22},.74);

gsap.timeline({scrollTrigger:{trigger:interiors,start:'top bottom',end:'top top',scrub:.45}}).from('.cinematic-interiors h2',{yPercent:35,autoAlpha:0,duration:.28}).from('.interior-frame',{clipPath:'inset(0 0 100% 0)',y:48,duration:.52,ease:'power3.inOut'},.08).from('.interior-pager,.cinematic-interiors p',{y:20,autoAlpha:0,stagger:.045,duration:.28},.44);
gsap.to('.interior-frame img',{scale:1.12,yPercent:-5,ease:'none',scrollTrigger:{trigger:interiors,start:'top top',end:'bottom bottom',scrub:.55}});

const closing=document.querySelector('.closing');gsap.fromTo(closing.querySelector('h2'),{clipPath:'inset(0 100% 0 0)',xPercent:-8},{clipPath:'inset(0%)',xPercent:0,scrollTrigger:{trigger:closing,start:'top 65%',end:'top 15%',scrub:.55}});

addEventListener('load',()=>setTimeout(()=>ScrollTrigger.refresh(),180));
