import{gsap}from'gsap';import{ScrollTrigger}from'gsap/ScrollTrigger';import{SplitText}from'gsap/SplitText';import{CustomEase}from'gsap/CustomEase';import Lenis from'lenis';import'lenis/dist/lenis.css';gsap.registerPlugin(ScrollTrigger,SplitText,CustomEase);CustomEase.create('era','0.75,0,0.25,1');const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const lenis=reduce?null:new Lenis({duration:1.2,smoothWheel:true,touchMultiplier:2});if(lenis){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
gsap.set('.loader .arch',{width:0,height:0});
gsap.timeline().to('.loader .arch',{width:'78%',height:'100%',duration:.75,ease:'era'},.15).to('.loader .arch',{width:'100%',borderRadius:0,duration:.55,ease:'era'},.9).to('.loader',{autoAlpha:0,duration:.2,ease:'power1.out'},1.45).set('.loader',{display:'none'});
const split=new SplitText('.hero h1',{type:'chars'});gsap.from(split.chars,{yPercent:115,rotateY:55,autoAlpha:0,stagger:.014,duration:.9,ease:'power3.out',delay:.82});gsap.from('.hero-title>em',{y:45,autoAlpha:0,rotate:-18,duration:.9,ease:'power3.out',delay:1.02});
const heroMedia=document.querySelector('.hero-media');
const heroTravel=()=>Math.max(0,heroMedia.offsetHeight-innerHeight);
gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom bottom',scrub:.5,invalidateOnRefresh:true}}).to(heroMedia,{y:()=>-heroTravel(),duration:1,ease:'none'},0).to('.hero-title',{y:()=>-innerHeight*.58,autoAlpha:0,duration:.31,ease:'power1.in'},.07).to('.hero h3,.hero .toggle',{y:-55,autoAlpha:0,duration:.18,ease:'power1.in'},.1).to('.hero-pins span',{autoAlpha:1,scale:1,stagger:.045,duration:.16,ease:'back.out(1.7)'},.48).to('.hero-apartments',{autoAlpha:1,y:0,duration:.2,ease:'power2.out'},.7);
gsap.fromTo('.circle',{scale:.18,yPercent:48},{scale:1,yPercent:0,ease:'era',scrollTrigger:{trigger:'.reasons',start:'top bottom',end:'top top',scrub:.45}});
const galleryRoot=document.querySelector('.gallery');
const galleryTitle=galleryRoot.querySelector('h2'),galleryFigure=galleryRoot.querySelector('figure'),galleryMeta=galleryRoot.querySelectorAll('.pager,.gallery p,.gallery strong');
const galleryData=[
  {image:'/assets/era/reason-location-card.webp',alt:'Mediterranean terrace overlooking the coast',title:'Real-Life Location',copy:'Nestled between pristine beaches, world-class golf courses and exclusive wellness clubs, Solenne Residences offers a rare balance of seclusion and seamless access to the finest Mediterranean lifestyle.'},
  {image:'/assets/era/reason-stay-card.webp',alt:'Solenne Residences terrace framed by Mediterranean planting',title:'Built to stay',copy:"Drawing on the spirit of Marbella's golden age, the design blends modern architecture with natural materials, lush landscaping and thoughtfully crafted spaces."},
  {image:'/assets/era/reason-boutique-card.webp',alt:'Private residential garden at Solenne Residences',title:'Boutique concept',copy:'A boutique gated community of 25 residences on Costa del Sol, designed around privacy, wellbeing and timeless Mediterranean living.'}
];
let galleryIndex=0;
function renderGallery(next,animate=true){
  galleryIndex=(next+galleryData.length)%galleryData.length;
  const data=galleryData[galleryIndex],image=galleryFigure.querySelector('img'),copy=galleryRoot.querySelector('p');
  const swap=()=>{image.src=data.image;image.alt=data.alt;galleryTitle.textContent=data.title;copy.textContent=data.copy;galleryRoot.querySelector('.pager b').textContent=galleryIndex+1;galleryRoot.querySelector('.pager span').textContent=galleryData.length};
  if(!animate){swap();return}
  gsap.timeline().to([galleryTitle,copy,galleryRoot.querySelector('strong')],{y:-12,autoAlpha:0,duration:.1,stagger:.015}).to(image,{clipPath:'inset(0 0 100% 0)',scale:1.035,duration:.18,ease:'power2.inOut'},0).add(swap).set(image,{clipPath:'inset(100% 0 0 0)',scale:1.035}).to(image,{clipPath:'inset(0%)',scale:1,duration:.22,ease:'power2.out'}).fromTo([galleryTitle,copy,galleryRoot.querySelector('strong')],{y:12,autoAlpha:0},{y:0,autoAlpha:1,duration:.16,stagger:.02},.14);
}
window.setBenefitSlide=(index,animate=false)=>renderGallery(index,animate);window.getBenefitSlide=()=>galleryIndex;
galleryRoot.querySelector('.gallery-prev').addEventListener('click',()=>renderGallery(galleryIndex-1));galleryRoot.querySelector('.gallery-next').addEventListener('click',()=>renderGallery(galleryIndex+1));
const clamp01=value=>Math.max(0,Math.min(1,value));
ScrollTrigger.create({trigger:galleryRoot,start:'top top',end:'bottom bottom',scrub:.18,onUpdate:self=>{
  const scaled=Math.min(2.999,self.progress*3),index=Math.floor(scaled),local=scaled-index;
  if(window.getBenefitSlide&&window.getBenefitSlide()!==index)window.setBenefitSlide?.(index,false);
  const titleIn=clamp01(local/.09),imageIn=clamp01((local-.04)/.14),metaIn=clamp01((local-.12)/.1),fadeOut=1-clamp01((local-.9)/.08),narrow=innerWidth<=800;
  gsap.set(galleryTitle,{autoAlpha:titleIn*fadeOut,y:gsap.utils.interpolate(70,0,titleIn),scale:gsap.utils.interpolate(.94,1,titleIn)});
  gsap.set(galleryFigure,{autoAlpha:imageIn*fadeOut,width:`${gsap.utils.interpolate(narrow?54:30,narrow?84:46,imageIn)}vw`,height:`${gsap.utils.interpolate(narrow?24:28,narrow?34:42,imageIn)}vh`,y:gsap.utils.interpolate(54,0,imageIn)});
  gsap.set(galleryMeta,{autoAlpha:metaIn*fadeOut,y:gsap.utils.interpolate(28,0,metaIn)});
}});
gsap.from('.statement h2',{yPercent:50,autoAlpha:0,scrollTrigger:{trigger:'.statement',start:'top 75%',end:'top 25%',scrub:true}});
gsap.to('.statement>img',{autoAlpha:0,scrollTrigger:{trigger:'.statement',start:'bottom 75%',end:'bottom 45%',scrub:true}});
gsap.timeline({scrollTrigger:{trigger:'.golden',start:'top bottom',end:'top top',scrub:.45}}).from('.golden h2',{xPercent:-45,autoAlpha:0,duration:.38}).from('.golden figure',{xPercent:65,clipPath:'inset(0 0 0 100%)',duration:.55,ease:'era'},.08);
gsap.to('.golden h2',{xPercent:-15,ease:'none',scrollTrigger:{trigger:'.golden',start:'top top',end:'bottom bottom',scrub:.5}});
const path=document.querySelector('.coast path');gsap.timeline({scrollTrigger:{trigger:'.coast',start:'top bottom',end:'top top',scrub:.45}}).from('.coast h2',{scale:.7,yPercent:55,autoAlpha:0,duration:.55}).from('.coast a',{scale:.4,autoAlpha:0,duration:.35},.28);
gsap.timeline({scrollTrigger:{trigger:'.coast',start:'top top',end:'bottom bottom',scrub:.45}}).to(path,{strokeDashoffset:0,duration:.7,ease:'none'}).from('.labels span',{y:35,autoAlpha:0,stagger:.05,duration:.3},.1);
gsap.from('.manifest h2',{yPercent:50,autoAlpha:0,scrollTrigger:{trigger:'.manifest',start:'top 75%',end:'top 20%',scrub:true}});
/* Residence-type motion is owned by fidelity.js so inactive slides never inherit inline animation state. */
gsap.timeline({scrollTrigger:{trigger:'.architecture',start:'top bottom',end:'top top',scrub:.45}}).from('.architecture .sticky',{clipPath:'inset(18% 22%)',scale:.76,duration:.55,ease:'era'}).from('.architecture h2',{xPercent:-30,autoAlpha:0,duration:.34},.22).from('.architecture blockquote',{y:42,autoAlpha:0,duration:.3},.36);
gsap.fromTo('.architecture img',{scale:1.35,yPercent:-8},{scale:1.06,yPercent:8,ease:'none',scrollTrigger:{trigger:'.architecture',start:'top top',end:'bottom bottom',scrub:true}});
gsap.timeline({scrollTrigger:{trigger:'.closing',start:'top bottom',end:'top top',scrub:.45}}).from('.closing .sticky',{clipPath:'inset(14% 10%)',scale:.8,duration:.52,ease:'era'}).from('.closing p,.closing h2,.closing em,.closing a',{y:42,autoAlpha:0,stagger:.035,duration:.34},.2);
gsap.fromTo('.closing img',{scale:1.3},{scale:1.04,ease:'none',scrollTrigger:{trigger:'.closing',start:'top top',end:'bottom bottom',scrub:.45}});
ScrollTrigger.create({start:0,end:'max',onUpdate:s=>document.querySelector('.rail b').textContent=String(Math.round(s.progress*100)).padStart(2,'0')});document.querySelectorAll('section').forEach(s=>ScrollTrigger.create({trigger:s,start:'top 35%',end:'bottom 35%',onEnter:()=>theme(s),onEnterBack:()=>theme(s)}));function theme(s){document.documentElement.style.setProperty('--chrome',s.matches('.hero,.pool,.aerial-location,.architecture,.closing')?'#f8f6ef':'#111c3b')}document.querySelectorAll('a[href^="#"]:not([data-route]):not([data-unit])').forEach(a=>a.onclick=e=>{let t=document.querySelector(a.hash);if(t){e.preventDefault();lenis?lenis.scrollTo(t,{duration:1.4}):t.scrollIntoView()}});addEventListener('load',()=>{if(!location.hash||document.querySelector(location.hash))scrollTo(0,0);ScrollTrigger.refresh()});
