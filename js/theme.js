// Runs in <head> so a dark-theme user never sees a light flash.
try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}
