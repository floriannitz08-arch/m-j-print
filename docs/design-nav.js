'use strict';
(()=>{
 const menus=[...document.querySelectorAll('header .mj-drop')];
 const closeExcept=keep=>menus.forEach(menu=>{if(menu!==keep)menu.open=false});
 menus.forEach(menu=>{
  menu.addEventListener('toggle',()=>{
   if(!menu.open)return;
   closeExcept(menu);
   const panel=menu.querySelector('.mj-menu-panel');
   panel.scrollTop=0;
   const bottom=panel.getBoundingClientRect().bottom;
   if(bottom>innerHeight)window.scrollBy(0,Math.min(bottom-innerHeight+10,Math.max(0,menu.getBoundingClientRect().top-10)));
  });
 });
 document.addEventListener('click',e=>{if(!e.target.closest('.mj-drop')||e.target.closest('a'))closeExcept(null)});
 document.addEventListener('focusin',e=>{if(!e.target.closest('.mj-drop'))closeExcept(null)});
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const open=menus.find(menu=>menu.open);
  if(open){open.open=false;open.querySelector('summary').focus()}
 });
})();
