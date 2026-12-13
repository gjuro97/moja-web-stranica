// Postavlja tamnu/svijetlu temu prije prikaza stranice (učitava se u <head>, bez odgode).
(function(){try{var t=localStorage.getItem("tema");if(t!=="tamna"&&t!=="svijetla"){t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"tamna":"svijetla";}document.documentElement.setAttribute("data-tema",t);}catch(e){}})();
