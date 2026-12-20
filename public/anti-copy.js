/* Kairos Shopping - anti-copia/clonagem (dissuasao no navegador; nao substitui protecao no servidor) */
(function(){
'use strict';
var s=document.createElement('style');
s.textContent='img,button,a{-webkit-user-drag:none;-webkit-touch-callout:none}body{-webkit-user-select:none;user-select:none}input,textarea,select,[contenteditable="true"]{-webkit-user-select:text;user-select:text}img{pointer-events:auto}';
(document.head||document.documentElement).appendChild(s);
function editable(e){return e&&e.closest&&e.closest('input,textarea,select,[contenteditable="true"]');}
function guard(e){if(!editable(e.target))e.preventDefault();}
['contextmenu','copy','cut','selectstart','dragstart'].forEach(function(t){document.addEventListener(t,guard,true);});
document.addEventListener('auxclick',function(e){if(e.target.closest&&e.target.closest('a,button,img'))e.preventDefault();},true);
document.addEventListener('keydown',function(e){
var k=(e.key||'').toLowerCase();
if(editable(e.target))return;
if(k==='f12'||((e.ctrlKey||e.metaKey)&&(k==='s'||k==='u'||k==='p'||k==='c'||k==='x'))||((e.ctrlKey||e.metaKey)&&e.shiftKey&&['i','j','c'].indexOf(k)>-1))e.preventDefault();
},true);
function protect(root){
(root.querySelectorAll?root.querySelectorAll('img,a,button'):[]).forEach(function(el){el.setAttribute('draggable','false');el.ondragstart=function(){return false;};if(el.tagName==='IMG')el.oncontextmenu=function(){return false;};});
}
function init(){protect(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1){protect(n);if(n.matches&&n.matches('img,a,button')){n.setAttribute('draggable','false');}}});});}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
