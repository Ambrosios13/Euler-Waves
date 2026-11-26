const button=document.querySelector('#focus');
function setFocus(active){document.body.classList.toggle('focus-mode',active);button.setAttribute('aria-pressed',String(active));button.textContent=active?'Sair do foco':'Modo foco';}
button.addEventListener('click',()=>setFocus(!document.body.classList.contains('focus-mode')));
document.addEventListener('keydown',event=>{if(event.key==='Escape')setFocus(false);});
