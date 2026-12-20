// Android: con los botones del sistema en pantalla, algunos móviles dan a la app más alto del que se ve y el menú de abajo queda debajo
(()=>{if(!/Android/i.test(navigator.userAgent))return;const h=document.documentElement,m=document.querySelector('meta[name=viewport]');
// sin «viewport-fit=cover», Chrome no extiende la app por debajo de los botones
m.content='width=device-width,initial-scale=1';
const app=matchMedia('(display-mode: standalone)').matches,sonda=document.createElement('i');sonda.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)';document.body.append(sonda);
function mide(){const a=innerHeight;if(a<200)return;h.classList.add('mide');h.style.setProperty('--alto',a+'px');
  // Si el alto llega casi al de toda la pantalla, no queda sitio para los botones: se reserva
  const tapa=app&&innerWidth<a&&!sonda.offsetHeight&&screen.height-a<45;h.style.setProperty('--sb',tapa?'48px':'env(safe-area-inset-bottom,0px)')}
mide();addEventListener('resize',mide);addEventListener('orientationchange',()=>setTimeout(mide,300));document.addEventListener('visibilitychange',()=>document.hidden||mide());setTimeout(mide,600)})();
webInicio();
