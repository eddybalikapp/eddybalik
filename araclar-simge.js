// Simge, açılış ekranı ve mağaza görsellerini üretir: node araclar-simge.js
const {chromium}=require(process.env.PW||'playwright');const fs=require('fs');
const font=fs.readFileSync('www/archivo-latin-wght-normal.woff2').toString('base64');
const yaprak=`<g><rect x="262" y="286" width="500" height="520" rx="34" fill="#ddd2ad"/><rect x="252" y="266" width="520" height="520" rx="34" fill="#efe6c8"/><rect x="242" y="236" width="540" height="530" rx="34" fill="#fffdf5"/><path d="M242 270a34 34 0 0 1 34-34h472a34 34 0 0 1 34 34v112H242z" fill="#c8102e"/><g fill="#1c1708"><rect x="356" y="186" width="42" height="112" rx="21"/><rect x="626" y="186" width="42" height="112" rx="21"/></g><text x="512" y="690" font-size="340" font-weight="900" text-anchor="middle" letter-spacing="-14" fill="#1c1708" font-family="A">31</text></g>`;
const svg=(ic,bg)=>`<style>@font-face{font-family:A;font-weight:100 900;src:url(data:font/woff2;base64,${font})}*{margin:0}svg{display:block;width:100vw;height:100vh}</style><svg viewBox="0 0 1024 1024">${bg?`<rect width="1024" height="1024" fill="${bg}"/>`:''}${ic}</svg>`;
const olcek=k=>`<g transform="translate(512 512) scale(${k}) translate(-512 -494)">${yaprak}</g>`;
const tek=`<g fill="#fff"><path fill-rule="evenodd" d="M150 250a80 80 0 0 1 80-80h564a80 80 0 0 1 80 80v580a80 80 0 0 1-80 80H230a80 80 0 0 1-80-80zM240 420v370a30 30 0 0 0 30 30h484a30 30 0 0 0 30-30V420z"/><rect x="290" y="80" width="90" height="190" rx="45"/><rect x="644" y="80" width="90" height="190" rx="45"/><rect x="467" y="480" width="90" height="170" rx="20"/><rect x="467" y="690" width="90" height="90" rx="20"/></g>`;
(async()=>{const b=await chromium.launch();const cek=async(yol,px,h,saydam)=>{const p=await b.newPage({viewport:{width:px,height:px}});await p.setContent(h);await p.evaluate(()=>document.fonts.load('900 20px A').then(()=>document.fonts.ready));fs.mkdirSync(require('path').dirname(yol),{recursive:true});await p.screenshot({path:yol,omitBackground:!!saydam});await p.close()};
const R='android/app/src/main/res/';
for(const[n,k]of[['mdpi',1],['hdpi',1.5],['xhdpi',2],['xxhdpi',3],['xxxhdpi',4]]){
 await cek(`${R}mipmap-${n}/ic_launcher_foreground.png`,108*k,svg(olcek(.78)),1);
 await cek(`${R}mipmap-${n}/ic_launcher.png`,48*k,svg(`<clipPath id="c"><rect width="1024" height="1024" rx="200"/></clipPath><g clip-path="url(#c)"><rect width="1024" height="1024" fill="#ffd02e"/>${olcek(1.2)}</g>`),1);
 await cek(`${R}mipmap-${n}/ic_launcher_round.png`,48*k,svg(`<circle cx="512" cy="512" r="512" fill="#ffd02e"/>${olcek(1.02)}`),1);
 await cek(`${R}drawable-${n}/ic_stat_songun.png`,24*k,svg(tek),1)}
await cek('magaza/simge-512.png',512,svg(olcek(1.2),'#ffd02e'));
await cek('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',1024,svg(olcek(1.2),'#ffd02e'));
for(const s of['','-1','-2'])await cek(`ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732${s}.png`,2732,svg(olcek(.32),'#ffd02e'));
await b.close()})();
