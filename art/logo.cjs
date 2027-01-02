// Original condensed lettering, with the two rows optically fitted to the cart.
const paths={
 U:[86,'M0 2H31V80Q31 94 43 94T55 80V2H86V85Q86 121 43 121T0 85Z'],
 L:[66,'M0 2H31V91H66V119H0Z'],
 T:[79,'M0 2H79V29H55V119H24V29H0Z'],
 I:[32,'M0 2H32V119H0Z'],
 M:[107,'M0 119V2H37L54 57L70 2H107V119H78V57L64 98H43L29 57V119Z'],
 O:[84,'M34 0H50Q84 0 84 34V85Q84 121 50 121H34Q0 121 0 85V34Q0 0 34 0ZM42 26Q31 26 31 38V82Q31 95 42 95T53 82V38Q53 26 42 26Z'],
 C:[82,'M82 47H51V37Q51 26 41 26T31 37V84Q31 95 41 95T51 84V71H82V88Q82 121 47 121H34Q0 121 0 88V33Q0 0 34 0H47Q82 0 82 33Z'],
 H:[85,'M0 2H31V46H54V2H85V119H54V73H31V119H0Z'],
 A:[92,'M0 119 23 2H69L92 119H61L58 98H34L30 119ZM38 74H54L46 31Z'],
 N:[89,'M0 2H31L60 60V2H89V119H59L30 61V119H0Z'],
 G:[86,'M85 42H54V37Q54 26 43 26Q31 26 31 38V83Q31 96 43 96Q55 96 55 84V76H42V52H86V90Q86 121 47 121H35Q0 121 0 87V35Q0 0 34 0H48Q85 0 85 34Z']
};
function row(id,str,x,y,w,h){
 const n=[...str].reduce((a,k)=>a+paths[k][0]+8,-8);
 let r='<g id="'+id+'" stroke-linejoin="round" fill-rule="evenodd" transform="translate('+x+' '+y+') scale('+w/n+' '+h/121+')">';
 let p=0;
 if(id==='top')r+='<path d="M24 -8 40 -34H76L53 -8Z"/>';
 for(let k of str){
   r+='<path transform="translate('+p+' 0)" d="'+paths[k][1]+'"/>';p+=paths[k][0]+8;
 }
 return r+'</g>';
}
const out=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-15 0 958 459" stroke-linejoin="round" stroke-linecap="round"><title>Último changuito</title><defs>
<linearGradient id="cream" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".63" stop-color="#fffdf5"/><stop offset="1" stop-color="#ffeecb"/></linearGradient>
<linearGradient id="orange" x2="0" y2="1"><stop stop-color="#ffce32"/><stop offset=".54" stop-color="#ff9c18"/><stop offset="1" stop-color="#ff7415"/></linearGradient>
${row('top','ULTIMO',224,0,571,149)}${row('bottom','CHANGUITO',0,170,805,135)}</defs>
<g transform="translate(112 108) rotate(-5.4) skewX(-14)">
 <g fill="#132437" stroke="#132437" stroke-width="24">
 <use xlink:href="#top" y="11"/><use xlink:href="#top"/>
 <use xlink:href="#bottom" y="11"/><use xlink:href="#bottom"/>
 <path d="M16 198H-29M5 231H-49M5 264H-24M793 42H831M788 72H849M787 102H825"/>
 </g>
 <path d="M-29 198H-8M-49 231H-8M-24 264H-8" stroke="#ffa122" stroke-width="8"/>
 <path d="M802 42H831M802 72H849M802 102H825" stroke="#fff8de" stroke-width="8"/>
 <use xlink:href="#top" y="10" fill="#a3b5bf" stroke="#a3b5bf" stroke-width="3"/>
 <use xlink:href="#top" fill="url(#cream)" stroke="url(#cream)" stroke-width="3"/>
 <use xlink:href="#bottom" y="9" stroke="#ce4810" fill="#ce4810" stroke-width="3"/>
 <use xlink:href="#bottom" fill="url(#orange)" stroke="url(#orange)" stroke-width="3"/>
 <g transform="translate(0 0) rotate(4 100 90)">
  <g stroke="#142336">
   <g transform="rotate(23 165 50)">
    <rect x="134" y="-36" width="45" height="113" rx="23" fill="#ffbd3e" stroke-width="10"/>
    <path d="M162-15H174M160 5H174M159 24H174" stroke="#d16817" stroke-width="7"/>
   </g>
   <g transform="rotate(-12 85 41)">
    <path d="M51 73V12L70 -9H105L117 12V73" stroke-width="9" fill="#40bcfa"/>
    <path d="M57 19H111V42H57Z" fill="#fff4dc" stroke="none"/>
   </g>
   <path d="M117 25Q90 11 99-2Q119-6 122 16Q124-9 145-6Q148 16 117 25Z" stroke-width="8" fill="#60cd41"/>
   <path d="M123 70C99 74 77 15 119 22C169 7 150 65 123 70" fill="#f34632" stroke-width="8"/>
   <path d="M20 10H40L72 118L176 118" fill="none" stroke-width="28"/>
   <path d="M14 9H40L72 118L175 118" fill="none" stroke="#f6f4e7" stroke-width="10"/>
   <path d="M53 46H198L183 94L67 101Z" fill="#f65033" stroke-width="10"/>
   <path d="M70 58H181" stroke="#ff9974" stroke-width="6"/>
   <path d="M88 71L91 85M116 71L117 84M144 71L143 83M169 71L166 82" stroke-width="9"/>
   <circle cx="86" cy="141" r="17" fill="#fdf1d5" stroke-width="11"/><circle cx="170" cy="141" r="17" fill="#fdf1d5" stroke-width="11"/>
   <path d="M0 48H26M-12 75H35M5 101H41" stroke-width="18"/><path d="M0 48H26M-12 75H35M5 101H41" stroke="#fff5d6" stroke-width="6"/>
  </g>
 </g>
</g></svg>`;
require('fs').writeFileSync('dist/logo.svg',out);
