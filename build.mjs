import {icon,wordmark} from './art.mjs'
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
const productBanner=section('live-banner products product-banner',
 '<div class="live-title">'+small('Products & Brands')+'<h1>A world of<br>trusted <em>brands.</em></h1>'+p('Food, beverages and household essentials for retailers, wholesalers and hospitality businesses across Ghana.')+
 actions('<a class="pill" href="#featured-products">Explore Featured Products'+icon('down')+'</a>')+'</div>'+
 '<div class="product-origin"><div class="product-origin-mark" aria-hidden="true">'+icon('box')+'</div><span>Wholesale distribution</span><strong>From Lebanon.<br>Across Ghana.</strong>'+p('Supplied in cases and bulk.')+'</div>')
const featuredItems=[
 ['Spices & Seasonings','Abido','Chicken Spices','50 g','abido-chicken-spices.png',1167,1348],
 ['Nuts & Snacks','Fantasia','Peanut Curls','50 g','fantasia-peanut-curls.png',1086,1448],
 ['Pantry & Condiments','Yamama','Pomegranate Molasses','750 ml','yamama-pomegranate-molasses.png',1024,1536],
 ['Household Essentials','Carmel','Cotton Flowers Cleaner','800 ml','carmel-cotton-flowers-cleaner.png',443,724]
]
const featuredProducts='<section class="featured-products" id="featured-products" aria-labelledby="featured-products-title">'+
 '<div class="featured-heading"><div>'+small('Selected for your shelves')+'<h2 id="featured-products-title">Featured Products</h2></div>'+
 p('A selection from our wholesale range.')+'</div>'+
 '<ul class="featured-grid">'+featuredItems.map(([category,brand,name,size,file,w,h])=>
  '<li><article class="featured-card"><div class="featured-photo"><img src="/products/featured/'+file+'" width="'+w+'" height="'+h+'" alt="'+esc(brand+' '+name)+'" loading="lazy" decoding="async"></div>'+
 '<div class="featured-copy"><span class="featured-category">'+esc(category)+'</span><h3>'+esc(brand)+'</h3><div class="featured-meta">'+p(name)+'<span>'+esc(size)+'</span></div></div></article></li>').join('')+'</ul>'+
 actions(pricing)+'</section>'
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
// A brand tile: the logo large, the brand name small underneath. A brand with no logo file yet
// shows its initials in the logo space, so the grid stays even.
const pngSize=file=>{const b=readFileSync(file);return b.toString('ascii',12,16)==='IHDR'?[b.readUInt32BE(16),b.readUInt32BE(20)]:null}
function brandTile(name){
 const id=key(name)
 const file=logos.get(id)||logos.get(({judi:'judilebanon',abido:'abidospices',danwayiceberg:'danway'})[id])
 const caption='<span class="brand-name">'+esc(name)+'</span></li>'
 if(!file){
  const initials=name.split(/[\s-]+/).filter(w=>!/^al$/i.test(w)).map(w=>w[0]).join('').slice(0,2).toUpperCase()
  return '<li><span class="brand-logo"><span class="brand-initials" aria-hidden="true">'+esc(initials)+'</span></span>'+caption
 }
 const url='/brands/'+file
 copyFileSync(logoDir+'/'+file,'dist'+url)
 const size=pngSize(logoDir+'/'+file)
 return `<li><span class="brand-logo"><img src="/brands/${encodeURIComponent(file)}" alt="" ${size?`width="${size[0]}" height="${size[1]}" `:''}loading="lazy" decoding="async"></span>${caption}`
}
const brandGrid='<ul class="names">'+c.brands.map(brandTile).join('')+'</ul>'
const brands=section('brands',heading('Featured Brands')+brandGrid+actions(pricing+catalogue))
const productBrands=section('brands',heading('Featured Brands')+brandGrid+actions(catalogue))
// Product range coverflow. Photos are Unsplash stock placeholders until real product shots are supplied.
const chevron=d=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const photo=id=>`https://images.unsplash.com/photo-${id}?w=640&h=640&fit=crop&q=70&auto=format`
const homeRangeProducts=new Map([
 ["Spices & Seasonings", ["abido-chicken-spices.webp", "Abido Chicken Spices, 50 g"]],
 ["Nuts & Snacks", ["fantasia-peanut-curls.webp", "Fantasia Peanut Curls, 50 g"]],
 ["Coffee & Hot Drinks", ["mattina-dark-light-hot-chocolate.webp", "Mattina Dark Light Hot Chocolate, 10 g"]],
 ["Cooking Oils", ["boulos-extra-virgin-olive-oil.webp", "Boulos Premium Extra Virgin Olive Oil, 250 ml"]],
 ["Juices & Soft Drinks", ["candia-orange-nectar.webp", "Candia Orange Nectar, 180 ml"]],
 ["Chocolate & Sweets", ["erko-twist-sticks.webp", "Erko Twist Sticks Marshmallows, 70 g"]],
 ["Biscuits & Bakery", ["elegance-biscotto-double-chocolate.webp", "Elegance Biscotto Double Chocolate, 34 g"]],
 ["Canned & Preserved Foods", ["california-garden-sweet-corn.webp", "California Garden Whole Kernel Sweet Corn"]],
 ["Pasta, Rice & Grains", ["al-ajdad-basmati-rice.webp", "Al-Ajdad Long Grain Basmati Rice"]],
 ["Household Essentials", ["carmel-cotton-flowers-cleaner.webp", "Carmel Cotton Flowers All-Purpose Cleaner, 800 ml"]],
])
const rangeCards=(showProducts)=>c.range.map(([title,text,id,alt,use],i)=>{
 const product=showProducts?homeRangeProducts.get(title):null
 if(showProducts&&!product)throw new Error("Missing home slider product: "+title)
 return `<figure class="coverflow-card" role="group" aria-roledescription="slide" aria-label="${i+1} of ${c.range.length}: ${esc(title)}"><img src="${product?"/products/home-slider/"+product[0]:photo(id)}" alt="${esc(product?product[1]:alt)}" width="640" height="640" loading="lazy" decoding="async" draggable="false"><figcaption><strong>${esc(title)}</strong>${product?`<p class="coverflow-product-name">${esc(product[1])}</p>`:""}${p(text)}<dl><div><dt>Supplied in</dt><dd>Cases &amp; bulk</dd></div><div><dt>Ideal for</dt><dd>${esc(use)}</dd></div><div><dt>Delivery</dt><dd>All 16 regions</dd></div></dl></figcaption></figure>`
}).join('')
const range=(showProducts=false)=>section(showProducts?'range range-catalogue':'range',small('Our Product Range')+heading(c.rangeTitle)+p(c.rangeIntro)+
 `<div class="coverflow" role="region" aria-roledescription="carousel" aria-label="Product categories"><div class="coverflow-stage"><div class="coverflow-frame" tabindex="0"><div class="coverflow-track">${rangeCards(showProducts)}</div></div>`+
 `<button type="button" class="coverflow-nav prev" aria-label="Previous category" hidden>${chevron('m15 18-6-6 6-6')}</button><button type="button" class="coverflow-nav next" aria-label="Next category" hidden>${chevron('m9 18 6-6-6-6')}</button></div>`+
 `<div class="coverflow-caption" aria-live="polite"></div><div class="coverflow-dots" hidden>${c.range.map(([title])=>`<button type="button" aria-label="Show ${esc(title)}"></button>`).join('')}</div></div>`)
const partnerNames=[...pending.retail,...pending.hospitality]
const partnerGrid=section('business-partners','<h2 id="business-partners">Business Partners</h2>'+
 '<div class="partner-window" role="region" aria-labelledby="business-partners" tabindex="0"><ul class="partner-grid">'+partnerNames.map((name,i)=>{
  const x=(i%4)*250+15,y=Math.floor(i/4)*155+9
  return '<li><div aria-hidden="true" class="partner-symbol" style="background-position:'+x/7.8+'% '+y/8.24+'%"></div><span>'+esc(name)+'</span></li>'
 }).join('')+'</ul></div>')
const partnerHero='<section class="live-banner partner partner-hero" aria-labelledby="partner-hero-title">'+
 '<div class="live-title">'+small(c.menu['/partner'])+'<h1 id="partner-hero-title">'+esc(c.partners[0])+'</h1>'+
 p('Whether you buy for a business in Ghana or want to supply the market, we can help you find the right way to work with Box For Less.')+
 actions(pill('#customer','For buyers')+pill('#supplier','For suppliers'))+'</div></section>'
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
// Hero: three drifting rows of product and supply-chain photos that melt at the edges (marquee.js).
// Photos must allow cross-origin use for WebGL; Unsplash does. They are stock placeholders for real photography.
const heroPhoto=id=>`https://images.unsplash.com/photo-${id}?w=720&h=540&fit=crop&q=70&auto=format`
const heroRows=c.heroRows.map(row=>row.map(([id,alt])=>({src:heroPhoto(id),alt})))
const hero=`<section class="marquee-hero" tabindex="0" aria-roledescription="image marquee" aria-label="Products and supply chain" aria-describedby="marquee-hint" aria-keyshortcuts="ArrowLeft ArrowRight">
<canvas aria-hidden="true"></canvas><div class="marquee-panel" aria-hidden="true"></div>
<div class="marquee-copy"><div class="route-label"><span>Lebanon</span><i aria-hidden="true"></i><span>Ghana</span></div>
<h1>${esc(c.headline).replace('across Ghana.','<strong>across Ghana.</strong>')}</h1>${p(c.intro[0])}${actions(customer+catalogue)}</div>
<p id="marquee-hint" class="visually-hidden">Use the Left and Right arrow keys to push the rows of photos in that direction. With a mouse or touch, drag a row sideways to move it.</p>
<ul class="visually-hidden" aria-label="Photos in the background">${heroRows.flat().map(({alt})=>'<li>'+esc(alt)+'</li>').join('')}</ul>
<script type="application/json" class="marquee-data">${JSON.stringify(heroRows).replaceAll('<','\\u003c')}</script></section>`
const glance=section('glance',heading('Box For Less at a glance')+
 '<dl>'+[
  ['/services',c.regions.length,'Regions served in Ghana'],
  ['/products',c.brands.length,'Featured brands'],
  ['/services',c.services.length,'Trade services']
 ].map(([url,total,label])=>`<div><dt>${link(url,label)}</dt><dd>${total}</dd></div>`).join('')+'</dl>')
const intro=section('intro overview',split('<h2 id="supply">'+esc(c.aboutTitle)+'</h2>',p(c.intro[1])+pill('/about','About Us'))+cards(c.benefits))
const home=hero+intro+services()+homeNetwork+range(true)+brands+'<!--partner-grid-->'+choices+questions
const inputs=c.fields.map((field,i)=>{
 const name=field.toLowerCase().replaceAll(' ','-')
 const input=i===6?'<textarea rows="4" name="message"></textarea>':'<input type="'+(i===3?'tel':i===4?'email':'text')+'" name="'+name+'">'
 return '<label>'+esc(field)+input+'</label>'
}).join('')
const enquiry=`<form><h2 id="topic">Business enquiries</h2><p>Call our team for stock availability, trade prices or a catalogue. Online enquiries are currently unavailable.</p><details><summary>What to have ready when you call</summary><fieldset disabled>${inputs}</fieldset></details></form>`
const contactPanel=`<div class="call-panel"><a href="tel:${c.telephone.replaceAll(' ','')}" class="pill">${icon('phone')} Call ${esc(c.telephone)}</a><div>${icon('clock')}<div>Opening hours<strong>${esc(c.hours)}</strong></div></div></div>`
const pages={
 '/':[c.seo[1],home],
 '/about':[c.footer,banner('/about',c.aboutTitle,c.about[0],'',pill('/partner','Partner With Us'))+section('intro story',split(heading('From Lebanon to Ghana.'),paragraphs(c.about.slice(1))))+glance+purpose+why+partnerships],
 '/products':[c.productsIntro,productBanner+featuredProducts+range()+productBrands+(pending.catalogue.length?section('freight',cards(pending.catalogue)):'')],
 '/services':[c.servicesIntro,services(true)+homeNetwork+questions],
 '/partner':[c.partners[1],partnerHero+choices+partnerships],
 '/contact':[c.contact[1],section('contact',split(small('Contact Us')+'<h1>'+esc(c.contact[0])+'</h1>'+p(c.contact[1])+contactPanel,enquiry))]
}
const logo=`<a href="/" class="wordmark" aria-label="Box For Less home"><img src="/logo.png" alt="" width="166" height="128"><span>Box For Less</span></a>`
const header=`<header class="header">${logo}<nav aria-label="Primary">${links}</nav>${customer}<button class="header-menu-toggle-wrap" aria-label="Open menu" aria-expanded="false" aria-controls="routes">${icon('menu')}</button></header>
<nav id="routes" aria-label="Site menu" hidden><button aria-label="Close menu">${icon('close')}</button>${links}</nav>`
// Footer: a statement and link columns above a giant monoline wordmark that doubles as a keep-it-up game (rally.js).
const startLinks=['Become a Customer','Request Our Catalogue','Request Trade Pricing','Supply to Us'].map(topic=>link('/contact?subject='+encodeURIComponent(topic),topic)).join('')
const footer=`<footer class="rally-footer"><div class="footer-top"><div class="footer-lead">${logo}<p class="footer-statement">Quality products, supplied across Ghana.</p>${pending.slogan?p(pending.slogan):''}${p(c.footer)}<a class="footer-cta" href="/contact"><span>Talk to our trade team</span><i>${icon('arrow')}</i></a></div>
<div><h3>Business enquiries</h3>${contact}${p('Part of the Double A Group.')}</div><nav aria-label="Quick links"><h3>Quick links</h3>${links}</nav><nav aria-label="Get started"><h3>Get started</h3>${startLinks}</nav></div>
<div class="rally">${wordmark('box for less')}<p class="rally-hud" hidden><span>Keep the box up · tap it</span><span>Score <b class="score">0</b></span><span>Best <b class="best">0</b></span></p></div>
<small>© 2026 Box For Less. All rights reserved. <span><a href="https://www.geoboundaries.org/api/current/gbOpen/GHA/ADM1/">geoBoundaries</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a></span></small></footer>`

mkdirSync('dist',{recursive:true})
if(partnerNames.length)copyFileSync('review/partners.png','preview/partners.png')
if(pending.clientsApproved)copyFileSync('review/partners.png','dist/partners.png')
else rmSync('dist/partners.png',{force:true})
for(const name of ['about-warehouse.jpg','partner-together.jpg','apple-touch-icon.png','icon-512.png','og.png','manrope.woff2','manrope-license.txt','favicon.png','logo.png','truck.avif','ship.avif','ocean.jpg','motion.js','coverflow.js','rally.js','marquee.js','partners.js','wake.svg','local.css','content.css','local.js'])copyFileSync('preview/'+name,'dist/'+name)
mkdirSync('dist/products/featured',{recursive:true})
for(const [,,,,file] of featuredItems)copyFileSync('preview/products/featured/'+file,'dist/products/featured/'+file)
mkdirSync('dist/products/home-slider',{recursive:true})
for(const [file] of homeRangeProducts.values())copyFileSync('preview/products/home-slider/'+file,'dist/products/home-slider/'+file)
for(const [path,[description,body]] of Object.entries(pages)){
 const title=esc(path==='/'?c.seo[0]:c.menu[path]+' | Box For Less')
 const html=`<!doctype html><html lang="en-GH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Box For Less"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${esc(description)}">
<meta property="og:image" content="/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="/og.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png"><link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">${path==='/'?'<link rel="preconnect" href="https://images.unsplash.com" crossorigin>':''}<link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/local.css"><link rel="stylesheet" href="/content.css"><script defer src="/local.js"></script></head>
<body class="body page-${path.slice(1)||'home'}">${header.replaceAll('href="'+path+'"','href="'+path+'" aria-current="page"')}<main id="uc">${body}${path==='/contact'?'':section('news closing',heading(c.contact[0])+pill('/contact','Contact Us'))}</main>${footer}</body></html>`
 const name=path.slice(1)||'index'
 writeFileSync('preview/'+name+'.html',html.replace('<!--partner-grid-->',partnerNames.length?partnerGrid:''))
 const dir=path==='/'?'dist':'dist'+path
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'/index.html',html.replace('<!--partner-grid-->',pending.clientsApproved?partnerGrid:''))
}
console.log('Built six static Box For Less pages in dist/')
