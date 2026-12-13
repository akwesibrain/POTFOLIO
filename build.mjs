import {mark,icon,goods,cases,atlas,emblem} from './art.mjs'
import {existsSync,readdirSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,rmSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(name,'utf8'))
const c=read('content.json'),pending=existsSync('pending.json')?read('pending.json'):{retail:[],hospitality:[],catalogue:[]}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const p=s=>'<p>'+esc(s)+'</p>'
const paragraphs=arr=>arr.map(p).join('')
const heading=s=>'<h2>'+esc(s)+'</h2>'
const small=s=>'<small>'+esc(s)+'</small>'
const link=(path,text,cls='')=>'<a class="'+cls+'" href="'+esc(path)+'">'+esc(text)+'</a>'
const pill=(path,text)=>`<a class="pill" href="${esc(path)}">${text==='Request Our Catalogue'?icon('book'):''}${esc(text)}${text==='Request Our Catalogue'?'':icon('diagonal')}</a>`
const request=text=>pill('/contact?subject='+encodeURIComponent(text),text)
const customer=request('Become a Customer')
const catalogue=request('Request Our Catalogue')
const pricing=request('Request Trade Pricing')
const call=link('tel:'+c.telephone.replaceAll(' ',''),c.telephone)
const contact=call+p(c.hours)+[pending.address,pending.email,pending.whatsapp].filter(Boolean).map(p).join('')
const links=Object.entries(c.menu).map(([href,label])=>link(href,label)).join('')
const cards=items=>'<div class="cards">'+items.map(([label,body],i)=>'<article>'+icon((items===c.services?['box','globe','van','warehouse','tag','help']:items===c.why?['box','globe','tag','van','trade']:['box','warehouse','trade'])[i]||'box')+'<h3>'+esc(label)+'</h3>'+p(body)+'</article>').join('')+'</div>'
const list=items=>'<ul class="names">'+items.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>'
const section=(cls,body)=>'<section class="'+cls+'">'+body+'</section>'
const split=(left,right)=>'<div class="split"><div>'+left+'</div><div>'+right+'</div></div>'
const actions=buttons=>'<div class="actions">'+buttons+'</div>'
const banner=(path,title,description,art,buttons='')=>section('live-banner '+path.slice(1),'<div class="live-title">'+small(c.menu[path])+'<h1>'+esc(title)+'</h1>'+p(description)+(buttons?actions(buttons):'')+'</div>'+art)
const truck='<img class="truck" src="/truck.avif" alt="Cargo truck carrying a container">'
const ship='<div class="vessel"><div class="wake"></div><img class="ship" src="/ship.avif" alt="Container ship viewed from above"></div>'
const homeNetwork=section('sea distribution',heading(c.network[0])+ship+paragraphs(c.network.slice(1))+list(c.regions))
const services=(dedicated=false)=>section('freight', (dedicated?small('Our Services')+'<h1>'+esc(c.servicesTitle)+'</h1>':heading(c.servicesTitle))+p(c.servicesIntro)+'<div class="drive-track"><div class="truck-journey"><div class="truck-lane">'+truck+'</div>'+cards(c.services)+'</div></div>'+(dedicated?pricing:pill('/services','Our Services')))
const why=section('sea',heading('Why Choose Box For Less?')+cards(c.why))
const logoDir='preview/brands'
mkdirSync(logoDir,{recursive:true})
mkdirSync('dist/brands',{recursive:true})
const key=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'')
const logos=new Map(readdirSync(logoDir).filter(file=>/^[a-z0-9_ .-]+\.(png|webp|jpe?g|avif)$/i.test(file))
 .map(file=>[key(file.replace(/\.[^.]+$/,'')).replace(/^logo|logo$/g,''),file]))
function brandTile(name){
 const id=key(name)
 const file=logos.get(id)||logos.get(({judi:'judilebanon',abido:'abidospices',danwayiceberg:'danway'})[id])
 if(!file)return '<li><span>'+esc(name)+'</span></li>'
 const url='/brands/'+file
 copyFileSync(logoDir+'/'+file,'dist'+url)
 return `<li><img src="/brands/${encodeURIComponent(file)}" alt="${esc(name)}" decoding="async"></li>`
}
const brandGrid='<ul class="names">'+c.brands.map(brandTile).join('')+'</ul>'
const brands=section('brands',heading('Featured Brands')+brandGrid+actions(pricing+catalogue))
const partnerNames=[...pending.retail,...pending.hospitality]
const partnerGrid=section('business-partners','<h2 id="business-partners">Business Partners</h2>'+
 '<button class="partner-play" type="button" hidden>Pause</button><div class="partner-window" role="region" aria-labelledby="business-partners" tabindex="0"><ul class="partner-grid">'+partnerNames.map((name,i)=>{
  const x=(i%4)*250+15,y=Math.floor(i/4)*155+9
  return '<li><div aria-hidden="true" class="partner-symbol" style="background-position:'+x/7.8+'% '+y/8.24+'%"></div><span>'+esc(name)+'</span></li>'
 }).join('')+'</ul></div>')
const partnerships=section('intro',heading(c.partnerships[0])+p(c.partnerships[1]))+'<!--partner-grid-->'
const choices=section('news choices',split(icon('shop')+'<h2 id="customer">Become a Customer</h2>'+p(c.partners[2])+p('Tell us your business type, the products you need and your preferred collection or delivery location.')+customer,icon('box')+'<h2 id="supplier">Become a Supplier</h2>'+p(c.partners[4])+p('Introduce your brand, the range you offer and the quantities you can supply.')+request('Supply to Us')))
const faq=[
 ['Who can become a customer?',c.services[0][1]],
 ['Which regions do you serve?',c.services[2][1]],
 ['How does trade pricing work?',c.services[4][1]],
 ['Can I collect my order?',c.services[3][1]],
 ['How can I request the catalogue?','Call '+c.telephone+' between '+c.hours.replace('–','and')+' to request our catalogue.']
]
const questions=section('faq',split(heading('Frequently asked questions')+pill('/contact','Contact Us'),faq.map(([q,a])=>'<details><summary>'+esc(q)+'</summary>'+p(a)+'</details>').join('')))
const purpose=pending.purposeApproved?section('news',split(heading('Our Mission')+p(pending.mission),heading('Our Vision')+p(pending.vision))+heading('Our Core Values')+cards(pending.values)):''
const hero=section('orbit',`<canvas id="earth" width="1100" height="1100" aria-label="Box For Less distribution across Ghana"></canvas>
<div class="copy"><div class="route-label"><span>Lebanon</span><i aria-hidden="true"></i><span>Ghana</span></div>
<h1>${esc(c.headline).replace('across Ghana.','<strong>across Ghana.</strong>')}</h1>${p(c.intro[0])}${actions(customer+catalogue)}</div>
<a class="explore" href="#supply">${icon('down')}Explore our business</a>`)
const glance=section('glance',heading('Box For Less at a glance')+
 '<dl>'+[
  ['/services',c.regions.length,'Regions served in Ghana'],
  ['/products',c.brands.length,'Featured brands'],
  ['/services',c.services.length,'Trade services']
 ].map(([url,total,label])=>`<div><dt>${link(url,label)}</dt><dd>${total}</dd></div>`).join('')+'</dl>')
const intro=section('intro overview',split('<h2 id="supply">'+esc(c.aboutTitle)+'</h2>',p(c.intro[1])+pill('/about','About Us'))+cards(c.benefits))
const home=hero+intro+services()+homeNetwork+brands+'<!--partner-grid-->'+choices+questions
const inputs=c.fields.map((field,i)=>{
 const name=field.toLowerCase().replaceAll(' ','-')
 const input=i===6?'<textarea rows="4" name="message"></textarea>':'<input type="'+(i===3?'tel':i===4?'email':'text')+'" name="'+name+'">'
 return '<label>'+esc(field)+input+'</label>'
}).join('')
const enquiry=`<form><h2 id="topic">Business enquiries</h2><p>Call our team for stock availability, trade prices or a catalogue. Online enquiries are currently unavailable.</p><details><summary>What to have ready when you call</summary><fieldset disabled>${inputs}</fieldset></details></form>`
const contactPanel=`<div class="call-panel"><a href="tel:${c.telephone.replaceAll(' ','')}" class="pill">${icon('phone')} Call ${esc(c.telephone)}</a><div>${icon('clock')}<div>Opening hours<strong>${esc(c.hours)}</strong></div></div></div>`
const pages={
 '/':[c.seo[1],home],
 '/about':[c.footer,banner('/about',c.aboutTitle,c.about[0],atlas,pill('/partner','Partner With Us'))+section('intro story',split(heading('From Lebanon to Ghana.'),paragraphs(c.about.slice(1))))+glance+purpose+why+partnerships],
 '/products':[c.productsIntro,banner('/products',c.productsTitle,c.productsIntro,goods,pricing+catalogue)+brands+(pending.catalogue.length?section('freight',cards(pending.catalogue)):'')],
 '/services':[c.servicesIntro,services(true)+homeNetwork+questions],
 '/partner':[c.partners[1],banner('/partner',c.partners[0],c.partners[1],cases,pill('#customer','For buyers')+pill('#supplier','For suppliers'))+choices+partnerships],
 '/contact':[c.contact[1],section('contact',split(small('Contact Us')+'<h1>'+esc(c.contact[0])+'</h1>'+p(c.contact[1])+contactPanel,enquiry))]
}
const logo=`<a href="/" class="wordmark" aria-label="Box For Less home">${mark}<span>Box For Less</span></a>`
const header=`<header class="header">${logo}<nav aria-label="Primary">${links}</nav>${customer}<button class="header-menu-toggle-wrap" aria-label="Open menu" aria-expanded="false" aria-controls="routes">${icon('menu')}</button></header>
<nav id="routes" aria-label="Site menu" hidden><button aria-label="Close menu">${icon('close')}</button>${links}</nav>`
const footer=`<footer><div>${logo}${pending.slogan?p(pending.slogan):''}${p(c.footer)}${p('Part of the Double A Group.')}</div><nav aria-label="Quick links"><h3>Quick links</h3>${links}</nav><div><h3>Business enquiries</h3>${contact}</div>
<small>© 2026 Box For Less. All rights reserved. <span><a href="https://www.geoboundaries.org/api/current/gbOpen/GHA/ADM1/">geoBoundaries</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a></span></small></footer>`
writeFileSync('preview/favicon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -5 54 54"><rect x="-5" y="-5" width="54" height="54" rx="10" fill="#06172c"/>${emblem}</svg>`)

mkdirSync('dist',{recursive:true})
if(partnerNames.length)copyFileSync('review/partners.png','preview/partners.png')
if(pending.clientsApproved)copyFileSync('review/partners.png','dist/partners.png')
else rmSync('dist/partners.png',{force:true})
for(const name of ['globe.webp','apple-touch-icon.png','icon-512.png','og.png','manrope.woff2','manrope-license.txt','favicon.svg','truck.avif','ship.avif','ocean.jpg','planet.js','world.jpg','lights.png','clouds.png','regions.json','motion.js','partners.js','wake.svg','stars.png','earth.js','ghana.js','local.css','content.css','local.js'])copyFileSync('preview/'+name,'dist/'+name)
for(const [path,[description,body]] of Object.entries(pages)){
 const title=esc(path==='/'?c.seo[0]:c.menu[path]+' | Box For Less')
 const html=`<!doctype html><html lang="en-GH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Box For Less"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${esc(description)}">
<meta property="og:image" content="/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="/og.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png"><link rel="icon" href="/favicon.svg">${path==='/'?'<link rel="preload" href="/globe.webp" as="image">':''}<link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/local.css"><link rel="stylesheet" href="/content.css"><script defer src="/local.js"></script></head>
<body class="body page-${path.slice(1)||'home'}">${header.replaceAll('href="'+path+'"','href="'+path+'" aria-current="page"')}<main id="uc">${body}${path==='/contact'?'':section('news closing',heading(c.contact[0])+pill('/contact','Contact Us'))}</main>${footer}</body></html>`
 const name=path.slice(1)||'index'
 writeFileSync('preview/'+name+'.html',html.replace('<!--partner-grid-->',partnerNames.length?partnerGrid:''))
 const dir=path==='/'?'dist':'dist'+path
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'/index.html',html.replace('<!--partner-grid-->',pending.clientsApproved?partnerGrid:''))
}
console.log('Built six static Box For Less pages in dist/')


