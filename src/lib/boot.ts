const ART = {
  PINEBROOK: [
    "  ___  ___  _  _  ___  ___  ___   ___    ___   _  __",
    " | _ \\|_ _|| \\| || __|| _ )| _ \\ / _ \\  / _ \\ | |/ /",
    " |  _/ | | | .` || _| | _ \\|   /| (_) || (_) || ' <",
    " |_|  |___||_|\\_||___||___/|_|_\\ \\___/  \\___/ |_|\\_\\",
  ],
  TECHNOLOGIES: [
    "  _____  ___  ___  _  _  _  _   ___   _     ___    ___  ___  ___  ___",
    " |_   _|| __|/ __|| || || \\| | / _ \\ | |   / _ \\  / __||_ _|| __|/ __|",
    "   | |  | _|| (__ | __ || .` || (_) || |__| (_) || (_ | | | | _| \\__ \\",
    "   |_|  |___|\\___||_||_||_|\\_| \\___/ |____|\\___/  \\___||___||___||___/",
  ],
} as const;
const CREDIT = " Developed by github.com/itsyashvardhan";

const BLUES = ["#d6e8ff", "#a6cfff", "#78b6ff", "#4a9dff", "#3d92ff", "#2a85f7", "#1a7df0", "#0a74e8"];
const CREDIT_BLUE = "#5ac8fa";
const PLATE = "#0b1326";
const WIDTH = 76;

const plate = (text: string) => text.padEnd(WIDTH, " ");
const rows: [string, string][] = [
  ["", PLATE],
  ...[...ART.PINEBROOK, ...ART.TECHNOLOGIES].map((line, index): [string, string] => [line, BLUES[index]]),
  ["", PLATE],
  [CREDIT, CREDIT_BLUE],
  ["", PLATE],
];
const BANNER = rows.map(([text, colour]) => [plate(text), colour]);

const data = JSON.stringify({ banner: BANNER, plate: PLATE }).replace(/</g, "\\u003c");

export const BOOT_SCRIPT = `(function(){
var d=document.documentElement;
try{if(localStorage.getItem("sidebar")==="collapsed")d.setAttribute("data-sidebar","collapsed")}catch(e){}
var c=window.console;
if(!c)return;
var D=${data};
var print=typeof c.log==="function"?c.log.bind(c):null;
var quiet=function(){};
var facade={};
var names=["assert","clear","count","countReset","debug","dir","dirxml","error","group","groupCollapsed","groupEnd","info","log","profile","profileEnd","table","time","timeEnd","timeLog","timeStamp","trace","warn"];
try{Object.getOwnPropertyNames(c).forEach(function(k){if(names.indexOf(k)<0&&k!=="createTask"&&k!=="context"&&typeof c[k]==="function")names.push(k)})}catch(e){}
names.forEach(function(k){
facade[k]=quiet;
try{Object.defineProperty(c,k,{configurable:false,enumerable:true,get:function(){return quiet},set:quiet})}catch(e){try{c[k]=quiet}catch(e2){}}
});
if(typeof c.context==="function"){try{Object.defineProperty(c,"context",{configurable:false,enumerable:true,get:function(){return function(){return facade}},set:quiet})}catch(e){}}
var stop=function(e){e.preventDefault()};
window.addEventListener("error",stop,true);
window.addEventListener("unhandledrejection",stop,true);
window.onerror=function(){return true};
if(print){
var fmt="",css=[];
D.banner.forEach(function(r,i){
fmt+=(i?"\\n":"")+"%c"+r[0];
css.push("background:"+D.plate+";color:"+r[1]+";font:700 12px/1.25 ui-monospace,Menlo,Consolas,monospace");
});
print.apply(c,[fmt].concat(css));
}
})();`;
