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
const featuredItems=[
 ['Spices & Seasonings','Abido','Chicken Spices','50 g','abido-chicken-spices.webp',623,720],
 ['Nuts & Snacks','Fantasia','Peanut Curls','50 g','fantasia-peanut-curls.webp',540,720],
 ['Pantry & Condiments','Yamama','Pomegranate Molasses','750 ml','yamama-pomegranate-molasses.webp',480,720],
 ['Household Essentials','Carmel','Cotton Flowers Cleaner','800 ml','carmel-cotton-flowers-cleaner.webp',441,720]
]
const truck=(returning=false)=>'<div class="truck-lane'+(returning?' truck-lane-return':'')+'"'+(returning?' aria-hidden="true"':'')+'><div class="truck"'+(returning?' aria-hidden="true"':'')+'><img class="truck-vehicle" src="/truck.avif" alt="'+(returning?'':'Box For Less cargo truck carrying a container')+'" width="2664" height="614" loading="lazy" decoding="async"><span class="truck-brand" aria-hidden="true"><img src="/logo.png" alt="" width="166" height="128" loading="lazy" decoding="async"><b>Box For Less</b></span></div></div>'
const ship='<div class="vessel"><div class="wake"></div><img class="ship" src="/ship.avif" alt="Container ship viewed from above"></div>'
const homeNetwork=section('sea distribution',heading(c.network[0])+ship+paragraphs(c.network.slice(1))+list(c.regions))
const services=(dedicated=false)=>section('freight', (dedicated?small('Our Services')+'<h1>'+esc(c.servicesTitle)+'</h1>':heading(c.servicesTitle))+p(c.servicesIntro)+'<div class="drive-track"><div class="truck-journey">'+truck()+cards(c.services)+truck(true)+'</div></div>'+(dedicated?pricing:pill('/services','Our Services')))
const why=section('sea',heading('What to know before ordering')+cards(c.why))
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
const brands=section('brands',heading('Brands we distribute')+brandGrid+actions(pricing+catalogue))
// Product range coverflow. Photos are Unsplash stock placeholders until real product shots are supplied.
const chevron=d=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const homeFeatured=[
 [
  "Al Amir",
  "Cornichons · 660 g",
  "Al Amir makes pickles and preserved foods, including cornichons.",
  "al-amir-cornichons"
 ],
 [
  "Judi",
  "Sliced Green Olives · 600 g",
  "Judi makes olives and other pickled vegetables for shops and commercial kitchens.",
  "judi-green-olive-slices"
 ],
 [
  "Abido",
  "Chicken Spices · 50 g",
  "Abido makes ground spices, dried herbs and blends for cooking.",
  "abido-chicken-spices"
 ],
 [
  "Castania",
  "Mixed Kernels",
  "Castania makes roasted nuts and snack mixes.",
  "castania-mixed-kernels"
 ],
 [
  "Barista",
  "Instant Cappuccino with Chocolate Sprinkles · 20 sachets",
  "Barista makes coffee products, including instant cappuccino mixes.",
  null
 ],
 [
  "MACCAW",
  "Pineapple Juice · 1 L",
  "MACCAW makes fruit drinks, including pineapple juice.",
  "maccaw-pineapple-juice"
 ],
 [
  "Danway Iceberg",
  "Chocolate Milkshake · 180 ml",
  "Danway Iceberg makes flavoured dairy drinks, including chocolate milkshakes.",
  "danway-iceberg-chocolate-milkshake"
 ],
 [
  "UNO",
  "Chocolate Shake · 180 ml",
  "UNO makes single-serve drinks, including chocolate shakes.",
  "uno-chocolate-shake"
 ],
 [
  "Chtoura Garden",
  "Orange Blossom Water · 250 ml",
  "Chtoura Garden makes pantry ingredients used in Middle Eastern cooking, including orange blossom water.",
  "chtoura-garden-orange-blossom-water"
 ],
 [
  "Spartan",
  "Cameo Natural Ocean Fresh Foam Soap",
  "Spartan makes household cleaning products and hand soaps.",
  "spartan-cameo-ocean-fresh-foam-soap"
 ],
 [
  "Laziza",
  "Raspberry Malt · 330 ml",
  "Laziza makes non-alcoholic malt drinks in flavours such as raspberry.",
  "laziza-raspberry-malt"
 ],
 [
  "Al-Koura",
  "Olive Oil · 750 ml",
  "Al-Koura makes olive oil for dressings and cooking.",
  "al-koura-olive-oil"
 ],
 [
  "Plein Soleil",
  "Sliced Pineapple in Light Syrup · 560 g",
  "Plein Soleil makes canned and preserved foods, including fruit.",
  "plein-soleil-sliced-pineapple"
 ],
 [
  "Le Grand Chef",
  "Pizza Flour · 900 g",
  "Le Grand Chef makes flour and baking ingredients, including pizza flour.",
  "le-grand-chef-pizza-flour"
 ],
 [
  "GURU",
  "Iodized Fine Salt · 900 g",
  "GURU makes pantry staples such as iodised fine salt.",
  "guru-iodized-fine-salt"
 ],
 [
  "BONPRIX",
  "Skipjack Tuna",
  "BONPRIX makes packaged foods, including tinned skipjack tuna.",
  "bonprix-skipjack-tuna"
 ]
]

const homeFeaturedCards=c.brands.map((name,i)=>{
 const entry=homeFeatured.find(([brand])=>brand===name)
 if(!entry)throw new Error('Missing homepage description for '+name)
 const [,product,text,slug]=entry
 const logoFile=logos.get(key(name))
 if(!slug&&!logoFile)throw new Error('Missing fallback brand logo for '+name)
 const media=slug?'/products/brand-slider/'+slug+'.webp':'/brands/'+encodeURIComponent(logoFile)
 return '<figure class="coverflow-card" role="group" aria-roledescription="slide" aria-label="'+(i+1)+' of '+c.brands.length+': '+esc(name)+'">'+
  '<div class="brand-slider-title" aria-hidden="true">'+esc(name)+'</div>'+
  '<div class="brand-slider-media'+(slug?'':' brand-slider-logo')+'"><img src="'+media+'" alt="'+(slug?esc(name+' '+product):'')+'" loading="'+(i<3?'eager':'lazy')+'" decoding="async" draggable="false"></div>'+
  '<figcaption><span class="visually-hidden">'+esc(name)+'</span>'+p(text)+'</figcaption></figure>'
}).join('')
const homeBrandSlider=section('range range-brands',small('A look at our range')+heading('Featured Brands')+p('See a product from each featured brand. Ask for the catalogue if you need current pack sizes or want to check stock.')+
 '<div class="coverflow" role="region" aria-roledescription="carousel" aria-label="Featured brands">'+
 '<div class="coverflow-stage"><div class="coverflow-frame" tabindex="0" aria-label="Use the arrow keys to browse featured brands"><div class="coverflow-track">'+homeFeaturedCards+'</div></div>'+
 '<button type="button" class="coverflow-nav prev" aria-label="Previous brand" hidden>'+chevron('m15 18-6-6 6-6')+'</button><button type="button" class="coverflow-nav next" aria-label="Next brand" hidden>'+chevron('m9 18 6-6-6-6')+'</button></div>'+
 '<div class="coverflow-caption" aria-live="polite"></div><div class="coverflow-dots" hidden>'+c.brands.map(name=>'<button type="button" aria-label="Show '+esc(name)+'"></button>').join('')+'</div></div>')
const storyChapters=[
 [
  "pantry",
  "01",
  "Pantry",
  "The pantry, reimagined",
  "A closer look at Yamama pantry staples and Equia spreads and grains.",
  [
   "yamama-orange-blossom-water-300",
   "yamama-orange-blossom-water-750",
   "yamama-balsamic-vinegar",
   "equia-strawberry-jam",
   "equia-red-quinoa",
   "equia-gluten-free-vermicelli"
  ]
 ],
 [
  "kitchen",
  "02",
  "Baking & desserts",
  "From the kitchen",
  "Domo favourites for baking, pizza night and chilled desserts.",
  [
   "domo-vanilla-sugar",
   "domo-pizza-crust",
   "domo-cream-caramel",
   "domo-berry-jelly"
  ]
 ],
 [
  "drinks",
  "03",
  "Snacks",
  "The snack aisle",
  "Pretzels, chips and rice cakes from Croco, Fantasia and Equia.",
  [
   "croco-brezel-crackers-mix",
   "croco-salted-pretzels",
   "fantasia-salt-vinegar",
   "fantasia-wokkels",
   "fantasia-cheese-balls",
   "equia-quinoa-millet-rice-cakes"
  ]
 ],
 [
  "essentials",
  "04",
  "Everyday range",
  "Everyday favourites",
  "Equia rice cakes and a selection of Carmel household cleaners.",
  [
   "equia-oat-rice-cakes",
   "carmel-rose",
   "carmel-pine",
   "carmel-narcissus"
  ]
 ]
]
const storyProductDetails={
 "yamama-orange-blossom-water-300": "A few drops add a floral note to rice pudding, syrup or chilled lemonade.",
 "yamama-orange-blossom-water-750": "Add a floral finish to baklava syrup, custards or a pitcher of lemonade.",
 "yamama-balsamic-vinegar": "Whisk with olive oil for a dressing or splash over roasted vegetables.",
 "equia-strawberry-jam": "Spread on warm toast or spoon through plain yoghurt.",
 "equia-red-quinoa": "Toss with herbs and roasted vegetables for a colourful grain bowl.",
 "domo-vanilla-sugar": "Stir into cake batter, pancakes or whipped cream for a touch of vanilla.",
 "domo-pizza-crust": "Shape the dough, add your toppings and bake.",
 "domo-cream-caramel": "Serve chilled in ramekins for dessert at home or in a café.",
 "domo-berry-jelly": "Chill in individual cups or layer with fruit for an easy dessert.",
 "equia-gluten-free-vermicelli": "Try these fine noodles in broths, noodle salads or a quick stir-fry.",
 "croco-brezel-crackers-mix": "Serve the crisp pretzel mix with dips or add it to a sharing board.",
 "croco-salted-pretzels": "A salty crunch for snack bowls, lunch bags or a drink on the side.",
 "fantasia-salt-vinegar": "Tangy potato chips to pair with a sandwich or share straight from the bag.",
 "fantasia-wokkels": "Crunchy twisted snacks to serve in a bowl or eat straight from the bag.",
 "fantasia-cheese-balls": "Small cheese-flavoured snacks for lunchboxes or a shared bowl.",
 "equia-quinoa-millet-rice-cakes": "Top with hummus and cucumber for a quick savoury snack.",
 "equia-oat-rice-cakes": "Spread with nut butter or top with banana for a light bite.",
 "carmel-rose": "Rose-scented household cleaner. Check the label for suitable surfaces.",
 "carmel-pine": "Pine-scented household cleaner. Check the label before use.",
 "carmel-narcissus": "Narcissus-scented household cleaner. Use on the surfaces listed on the label."
}
const storyProducts=new Map([
 [
  "yamama-orange-blossom-water-300",
  {
   "brand": "Yamama",
   "label": "Orange Blossom Water · 300 ml",
   "src": "/products/brand-story/yamama-orange-blossom-water-300.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "yamama-orange-blossom-water-750",
  {
   "brand": "Yamama",
   "label": "Orange Blossom Water · 750 ml",
   "src": "/products/brand-story/yamama-orange-blossom-water-750.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "yamama-balsamic-vinegar",
  {
   "brand": "Yamama",
   "label": "Balsamic Vinegar · 300 ml",
   "src": "/products/brand-story/yamama-balsamic-vinegar.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "equia-strawberry-jam",
  {
   "brand": "Equia",
   "label": "Strawberry Jam · 300 g",
   "src": "/products/brand-story/equia-strawberry-jam.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "equia-red-quinoa",
  {
   "brand": "Equia",
   "label": "Red Quinoa · 400 g",
   "src": "/products/brand-story/equia-red-quinoa.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "domo-vanilla-sugar",
  {
   "brand": "Domo",
   "label": "Vanilla Sugar · 100 g",
   "src": "/products/brand-story/domo-vanilla-sugar.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "domo-pizza-crust",
  {
   "brand": "Domo",
   "label": "Pizza Crust Mix · 510 g",
   "src": "/products/brand-story/domo-pizza-crust.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "domo-cream-caramel",
  {
   "brand": "Domo",
   "label": "Cream Caramel · 70 g",
   "src": "/products/brand-story/domo-cream-caramel.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "domo-berry-jelly",
  {
   "brand": "Domo",
   "label": "Mixed Berry Jelly · 85 g",
   "src": "/products/brand-story/domo-berry-jelly.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "equia-gluten-free-vermicelli",
  {
   "brand": "Equia",
   "label": "Gluten-Free Vermicelli · 250 g",
   "src": "/products/brand-story/equia-gluten-free-vermicelli.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "croco-brezel-crackers-mix",
  {
   "brand": "Croco",
   "label": "Brezel Crackers Mix · 250 g",
   "src": "/products/brand-story/croco-brezel-crackers-mix.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "croco-salted-pretzels",
  {
   "brand": "Croco",
   "label": "Salted Pretzels",
   "src": "/products/brand-story/croco-salted-pretzels.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "fantasia-salt-vinegar",
  {
   "brand": "Fantasia",
   "label": "Salt & Vinegar Chips · 150 g",
   "src": "/products/brand-story/fantasia-salt-vinegar.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "fantasia-wokkels",
  {
   "brand": "Fantasia",
   "label": "Wokkels · 55 g",
   "src": "/products/brand-story/fantasia-wokkels.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "fantasia-cheese-balls",
  {
   "brand": "Fantasia",
   "label": "Cheese Balls · 45 g",
   "src": "/products/brand-story/fantasia-cheese-balls.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "equia-quinoa-millet-rice-cakes",
  {
   "brand": "Equia",
   "label": "Quinoa & Millet Rice Cakes · 125 g",
   "src": "/products/brand-story/equia-quinoa-millet-rice-cakes.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "equia-oat-rice-cakes",
  {
   "brand": "Equia",
   "label": "Oat Rice Cakes · 125 g",
   "src": "/products/brand-story/equia-oat-rice-cakes.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "carmel-rose",
  {
   "brand": "Carmel",
   "label": "Rose Cleaner · 800 ml",
   "src": "/products/brand-story/carmel-rose.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "carmel-pine",
  {
   "brand": "Carmel",
   "label": "Pine Cleaner · 800 ml",
   "src": "/products/brand-story/carmel-pine.webp",
   "w": 720,
   "h": 720
  }
 ],
 [
  "carmel-narcissus",
  {
   "brand": "Carmel",
   "label": "Narcissus Flowers Cleaner · 800 ml",
   "src": "/products/brand-story/carmel-narcissus.webp",
   "w": 720,
   "h": 720
  }
 ]
])
if(storyChapters.flatMap(x=>x[5]).length!==20||storyProducts.size!==20)throw new Error('Expected 20 editorial packshots')
const routeGlobe='<div class="route-art route-globe" aria-label="Earth showing Lebanon and Ghana">'+
 readFileSync('preview/distribution-globe.svg','utf8').replace('class="route-art" ','')+
 '<canvas width="730" height="590" role="img" aria-label="Earth globe showing Lebanon and Ghana"></canvas>'+
 '</div>'
const routeArchiveLabels={pantry:'Pantry & foodservice',kitchen:'Baking & desserts',drinks:'Snacks & sharing',essentials:'Household & everyday'}
const routeArchive='<details class="route-archive"><summary>See products and pack sizes</summary><div class="route-archive-groups">'+storyChapters.map(([id,,,,,selection])=>
 '<details open><summary>'+esc(routeArchiveLabels[id])+'</summary><dl>'+selection.map(slug=>{
  const photo=storyProducts.get(slug),detail=storyProductDetails[slug]
  if(!photo||!detail)throw new Error('Missing portfolio content for '+slug)
  return '<div><span aria-hidden="true"><img src="'+esc(photo.src)+'" alt="" width="58" height="58" loading="lazy" decoding="async"></span><div><dt>'+esc(photo.brand+' '+photo.label)+'</dt><dd>'+esc(detail)+'</dd></div></div>'
 }).join('')+'</dl></details>').join('')+'</div></details>'
const brandStory=`<div class="route-showcase"><section class="route-hero" aria-labelledby="route-title"><div class="route-wrap">
 <div class="route-hero-grid"><div class="route-hero-copy"><p class="route-tab route-accent"><span class="route-pulse"></span>Products &amp; Brands</p><h1 id="route-title">From Lebanon.<br><em>Across Ghana.</em></h1><p class="route-sub">We import food, drinks and household goods from Lebanon and supply businesses across Ghana.</p><a class="route-cta route-cia" href="#journey">See what we supply <span aria-hidden="true">↓</span></a></div>${routeGlobe}</div>
 <div class="route-hero-bar route-tab"><span><span class="route-pulse"></span>Lebanon &rarr; Ghana</span><span>Import &nbsp;/&nbsp; Wholesale &nbsp;/&nbsp; Distribution</span><span>16 regions served</span></div>
</div></section>
<section class="route-story" id="journey" aria-labelledby="route-journey-title"><div class="route-wrap">
 <div class="route-story-head"><div><p class="route-tab">How we supply businesses</p><h2 id="route-journey-title">From port to shelf.</h2></div><p class="route-body">Ask us about olives and spices for your kitchen, snacks for your shelves or cleaning products for your premises.</p></div>
 <div class="route-ribbon"><figure><img src="/products-cargo-hero.jpg" alt="Container ship at sea"><figcaption><p class="route-tab">01 / Source</p><h3>Imports from Lebanon</h3></figcaption></figure>
 <figure><img src="/about-warehouse.jpg" alt="Warehouse aisle"><figcaption><p class="route-tab">02 / Distribute</p><h3>Across all 16 regions</h3></figcaption></figure>
 <figure class="route-market"><div class="route-products"><img src="/products/brand-story/equia-strawberry-jam.webp" alt="Equia strawberry jam"><img src="/products/brand-story/yamama-orange-blossom-water-750.webp" alt="Yamama orange blossom water"><img src="/products/brand-story/fantasia-wokkels.webp" alt="Fantasia Wokkels"></div><figcaption><p class="route-tab">03 / Supply</p><h3>On Ghanaian shelves</h3></figcaption></figure></div>
 <div class="route-proof route-tab"><span><b>Box For Less</b> / Ghana &nbsp;·&nbsp; <a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/">Earth imagery: NASA</a></span><span>Retail &nbsp;/&nbsp; Wholesale &nbsp;/&nbsp; Hospitality</span></div>
${routeArchive}<div class="route-trade-link">${catalogue}</div></div></section></div>`
const partnerNames=[...pending.retail,...pending.hospitality]
const partnerGrid=section('business-partners','<h2 id="business-partners">Business Partners</h2>'+
 '<div class="partner-window" role="region" aria-labelledby="business-partners" tabindex="0"><ul class="partner-grid">'+partnerNames.map((name,i)=>{
  if(name==='Carrefour')return '<li><img class="partner-symbol partner-logo" src="/carrefour-logo.jpg" alt="" width="1200" height="628" loading="lazy" decoding="async"><span>Carrefour</span></li>'
  const x=(i%4)*250+15,y=Math.floor(i/4)*155+9
  return '<li><div aria-hidden="true" class="partner-symbol" style="background-position:'+x/7.8+'% '+y/8.24+'%"></div><span>'+esc(name)+'</span></li>'
 }).join('')+'</ul></div>')
const partnerHero='<section class="live-banner partner partner-hero" aria-labelledby="partner-hero-title">'+
 '<div class="live-title">'+small(c.menu['/partner'])+'<h1 id="partner-hero-title">'+esc(c.partners[0])+'</h1>'+
 p('Tell us what you need to buy, or what products you can supply.')+
 actions(pill('#customer','For buyers')+pill('#supplier','For suppliers'))+'</div></section>'
const partnerships=section('intro',heading(c.partnerships[0])+p(c.partnerships[1]))+'<!--partner-grid-->'
const choices=section('news choices',split(icon('shop')+'<h2 id="customer">Become a Customer</h2>'+p(c.partners[2])+p('Tell us what you need, how much you’re looking for and where you want the order delivered or collected.')+customer,icon('box')+'<h2 id="supplier">Become a Supplier</h2>'+p(c.partners[4])+p('Send us your brand name, product list and the quantities you can supply.')+request('Supply to Us')))
const faq=[
 ['Who can become a customer?','We take trade orders from shops, supermarkets, wholesalers, restaurants, hotels and caterers.'],
 ['Where do you deliver?','We serve all 16 regions of Ghana. Give us your town so we can confirm delivery for your order.'],
 ['How does trade pricing work?',c.services[4][1]],
 ['Can I collect my order?','Yes. Check with our team before coming so we can confirm the collection point and time.'],
 ['How can I request the catalogue?','Call '+c.telephone+' between '+c.hours.replace('–','and')+' to request our catalogue.']
]
const questions=section('faq',split(heading('Frequently asked questions')+pill('/contact','Contact Us'),faq.map(([q,a])=>'<details><summary>'+esc(q)+'</summary>'+p(a)+'</details>').join('')))
const purpose=pending.purposeApproved?section('news',split(heading('Our Mission')+p(pending.mission),heading('Our Vision')+p(pending.vision))+heading('Our Core Values')+cards(pending.values)):''
// Hero: three drifting rows of product and supply-chain photos that melt at the edges (marquee.js).
// Photos must allow cross-origin use for WebGL; Unsplash does. They are stock placeholders for real photography.
const heroPhoto=id=>`https://images.unsplash.com/photo-${id}?w=540&h=405&fit=crop&q=66&auto=format`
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
const home=hero+intro+services()+homeNetwork+homeBrandSlider+brands+'<!--partner-grid-->'+choices+questions
const inputs=c.fields.map((field,i)=>{
 const name=field.toLowerCase().replaceAll(' ','-')
 const input=i===6?'<textarea rows="4" name="message"></textarea>':'<input type="'+(i===3?'tel':i===4?'email':'text')+'" name="'+name+'">'
 return '<label>'+esc(field)+input+'</label>'
}).join('')
const enquiry=`<form><h2 id="topic">Business enquiries</h2><p>Call us to check stock, get a trade price or request the catalogue. We don’t take enquiries through this page.</p><details><summary>What we’ll ask when you call</summary><fieldset disabled>${inputs}</fieldset></details></form>`
const contactPanel=`<div class="call-panel"><a href="tel:${c.telephone.replaceAll(' ','')}" class="pill">${icon('phone')} Call ${esc(c.telephone)}</a><div>${icon('clock')}<div>Opening hours<strong>${esc(c.hours)}</strong></div></div></div>`
const pages={
 '/':[c.seo[1],home],
 '/about':[c.footer,banner('/about',c.aboutTitle,c.about[0],'',pill('/partner','Partner With Us'))+section('intro story',split(heading('Who we supply'),paragraphs(c.about.slice(1))))+glance+purpose+why+partnerships],
 '/products':[c.productsIntro,brandStory+(pending.catalogue.length?section('freight',cards(pending.catalogue)):'')],
 '/services':[c.servicesIntro,services(true)+homeNetwork+questions],
 '/partner':[c.partners[1],partnerHero+choices+partnerships],
 '/contact':[c.contact[1],section('contact',split(small('Contact Us')+'<h1>'+esc(c.contact[0])+'</h1>'+p(c.contact[1])+contactPanel,enquiry))]
}
const logo=`<a href="/" class="wordmark" aria-label="Box For Less home"><img src="/logo.png" alt="" width="166" height="128"><span>Box For Less</span></a>`
const header=`<header class="header">${logo}<nav aria-label="Primary">${links}</nav>${customer}<button class="header-menu-toggle-wrap" aria-label="Open menu" aria-expanded="false" aria-controls="routes">${icon('menu')}</button></header>
<nav id="routes" aria-label="Site menu" hidden><button aria-label="Close menu">${icon('close')}</button>${links}</nav>`
// Footer: a statement and link columns above a giant monoline wordmark that doubles as a keep-it-up game (rally.js).
const startLinks=['Become a Customer','Request Our Catalogue','Request Trade Pricing','Supply to Us'].map(topic=>link('/contact?subject='+encodeURIComponent(topic),topic)).join('')
const footer=`<footer class="rally-footer"><div class="footer-top"><div class="footer-lead">${logo}<p class="footer-statement">Wholesale supply across Ghana.</p>${pending.slogan?p(pending.slogan):''}${p(c.footer)}<a class="footer-cta" href="/contact"><span>Call or contact us</span><i>${icon('arrow')}</i></a></div>
<div><h3>Business enquiries</h3>${contact}${p('Part of the Double A Group.')}</div><nav aria-label="Quick links"><h3>Quick links</h3>${links}</nav><nav aria-label="Get started"><h3>Get started</h3>${startLinks}</nav></div>
<div class="rally">${wordmark('box for less')}<p class="rally-hud" hidden><span>Keep the box up · tap it</span><span>Score <b class="score">0</b></span><span>Best <b class="best">0</b></span></p></div>
<small>© 2026 Box For Less. All rights reserved. <span><a href="https://www.geoboundaries.org/api/current/gbOpen/GHA/ADM1/">geoBoundaries</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a></span></small></footer>`

mkdirSync('dist',{recursive:true})
if(partnerNames.length)copyFileSync('review/partners.png','preview/partners.png')
if(pending.clientsApproved){
 copyFileSync('review/partners.png','dist/partners.png')
 if(partnerNames.includes('Carrefour'))copyFileSync('preview/carrefour-logo.jpg','dist/carrefour-logo.jpg')
 else rmSync('dist/carrefour-logo.jpg',{force:true})
}
else{
 rmSync('dist/partners.png',{force:true})
 rmSync('dist/carrefour-logo.jpg',{force:true})
}
for(const name of ['about-warehouse.jpg','partner-together.jpg','hero-atlas.webp','apple-touch-icon.png','icon-512.png','og.png','manrope.woff2','manrope-license.txt','favicon.png','logo.png','truck.avif','ship.avif','ocean.jpg','motion.js','coverflow.js','rally.js','marquee.js','partners.js','wake.svg','local.css','content.css','local.js','brand-story.css','brand-story.js','globe-blue-marble.webp','globe-blue-marble-poster.webp','products-cargo-hero.jpg'])copyFileSync('preview/'+name,'dist/'+name)
mkdirSync('dist/products/featured',{recursive:true})
for(const [,,,,file] of featuredItems)copyFileSync('preview/products/featured/'+file,'dist/products/featured/'+file)
mkdirSync('dist/products/brand-slider',{recursive:true})
for(const [,,,slug] of homeFeatured)if(slug)copyFileSync('preview/products/brand-slider/'+slug+'.webp','dist/products/brand-slider/'+slug+'.webp')
mkdirSync('dist/products/brand-story',{recursive:true})
for(const {src} of storyProducts.values())copyFileSync('preview'+src,'dist'+src)
for(const [path,[description,body]] of Object.entries(pages)){
 const title=esc(path==='/'?c.seo[0]:c.menu[path]+' | Box For Less')
 const html=`<!doctype html><html lang="en-GH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Box For Less"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${esc(description)}">
<meta property="og:image" content="/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="/og.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png"><link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">${path==='/'?'<link rel="preload" as="image" href="/hero-atlas.webp" crossorigin>':''}<link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/local.css"><link rel="stylesheet" href="/content.css"><script defer src="/local.js"></script>${path==='/products'?'<link rel="stylesheet" href="/brand-story.css"><script defer src="/brand-story.js"></script>':''}</head>
<body class="body page-${path.slice(1)||'home'}">${(path==='/products'?header.replace(customer,pill('/partner','Partner with us')):header).replaceAll('href="'+path+'"','href="'+path+'" aria-current="page"')}<main id="uc">${body}${path==='/contact'?'':section('news closing',heading('Call us about your next order')+pill('/contact','Contact Us'))}</main>${footer}</body></html>`
 const name=path.slice(1)||'index'
 const styles='<style data-preview-styles>'+readFileSync('preview/local.css','utf8')+'\n'+readFileSync('preview/content.css','utf8')+'</style>'
 const previewHtml=html.replace('<link rel="stylesheet" href="/local.css"><link rel="stylesheet" href="/content.css">',()=>styles)
 writeFileSync('preview/'+name+'.html',previewHtml.replace('<!--partner-grid-->',partnerNames.length?partnerGrid:''))
 const dir=path==='/'?'dist':'dist'+path
 mkdirSync(dir,{recursive:true})
 writeFileSync(dir+'/index.html',html.replace('<!--partner-grid-->',pending.clientsApproved?partnerGrid:''))
}
console.log('Built six static Box For Less pages in dist/')
