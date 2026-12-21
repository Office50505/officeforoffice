import{gsap}from'gsap';import{ScrollTrigger}from'gsap/ScrollTrigger';
import'./cinematic.js';
gsap.registerPlugin(ScrollTrigger);

const hero=document.querySelector('.hero');
const night=document.querySelector('.night');
const dayNightToggle=document.querySelector('.toggle');
dayNightToggle?.setAttribute('aria-pressed','false');
dayNightToggle?.setAttribute('aria-label','Switch to night view');
dayNightToggle?.addEventListener('click',()=>{
  const active=hero.classList.toggle('night-mode');
  dayNightToggle.setAttribute('aria-pressed',String(active));
  dayNightToggle.setAttribute('aria-label',active?'Switch to day view':'Switch to night view');
  gsap.to(night,{autoAlpha:active?1:0,duration:.9,ease:'power2.inOut'});
});

const typeSlides=[...document.querySelectorAll('.type-slide')],typeButtons=[...document.querySelectorAll('.type-nav button')];
let activeType=-1;
function setType(i){
  if(i===activeType)return;
  activeType=i;
  typeSlides.forEach((slide,n)=>{
    const active=n===i;
    slide.classList.toggle('active',active);
    slide.setAttribute('aria-hidden',String(!active));
    gsap.killTweensOf(slide.querySelectorAll('figure img,.stats,.desc,h2'));
    if(active&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      gsap.fromTo(slide.querySelector('figure img'),{scale:1.045},{scale:1,duration:.65,ease:'power2.out',overwrite:true});
      gsap.fromTo(slide.querySelectorAll('.stats,.desc,h2'),{y:22,autoAlpha:0},{y:0,autoAlpha:1,duration:.38,stagger:.045,ease:'power2.out',overwrite:true});
    }
  });
  typeButtons.forEach((button,n)=>{button.classList.toggle('active',n===i);button.setAttribute('aria-current',n===i?'true':'false')});
}
setType(0); typeButtons.forEach((button,i)=>button.addEventListener('click',()=>setType(i)));
ScrollTrigger.create({trigger:'.residence-types',start:'top top',end:'bottom bottom',onUpdate:self=>setType(Math.min(2,Math.floor(self.progress*3)))});

addEventListener('load',()=>setTimeout(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ScrollTrigger.getAll().forEach(trigger=>{trigger.animation?.progress(1);trigger.kill()})}
  ScrollTrigger.refresh();
},100));
