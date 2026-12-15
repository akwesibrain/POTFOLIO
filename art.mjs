import {readFileSync} from 'node:fs'
export const emblem='<path fill="#ffc258" d="M2 11 22 1l9 4.5L11 16zM14 17.6l20-10 8 4-20 10zM2 14.7l18.5 9.4v19L2 33.6z"/><path fill="#ff913d" d="M24 24.1l18-9.3v18.9l-18 9.4z"/>'
export const mark=`<svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44">${emblem}</svg>`
const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7',
 diagonal:'M5 19 19 5M6 5h13v13',
 phone:'M6 3h3l2 5-3 2q1 4 6 6l2-3 5 2v3q0 3-4 3Q4 18 3 7q0-4 3-4',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 menu:'M2 8h20M2 16h20',
 close:'M5 5l14 14M19 5 5 19',
 down:'M12 3v18m-7-7 7 7 7-7',
 box:'M2 7l10-5 10 5v10l-10 5-10-5ZM2 7l10 5 10-5M12 12v10M7 4.5l10 5V14',
 globe:'M12 2a10 10 0 1 0 .01 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 trade:'M3 7h18l-5-5m5 15H3l5 5',
 van:'M1 17V5h13v12H7M1 17h2m11-9h4l4 5v4h-2m-4 0h-2M5 15a2 2 0 1 0 .1 0M18 15a2 2 0 1 0 .1 0',
 warehouse:'M2 21V8l10-6 10 6v13h-5V10H7v11ZM7 14h10M7 18h10',
 clock:'M12 2a10 10 0 1 0 .1 0M12 6v6l4 2',
 tag:'M3 3h9l10 10-9 9L3 12ZM8 7a1 1 0 1 0 .01 0',
 help:'M3 14v-3a9 9 0 0 1 18 0v6q0 5-9 5M3 11h4v7H3zm14 0h4v7h-4z',
 shop:'M4 12v9h16v-9M2 10l2-7h16l2 7q-2 5-5 0-3 5-5 0-3 5-5 0-3 5-5 0ZM9 21v-6h6v6'
}
export function icon(key){return `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`}
const regions=JSON.parse(readFileSync('preview/regions.json','utf8')).features
const map=regions.map((r,i)=>'<path stroke="#153e64" stroke-width="1.3" fill="'+['#214e72','#24577f','#2a608b'][i%3]+'" d="'+r.geometry.coordinates.map(ring=>ring.filter((_,j)=>j%3===0).map(([lon,lat],j)=>(j?'L':'M')+Math.round(360+lon*77)+' '+Math.round(895-lat*77)).join('')+'Z').join('')+'"/>').join('')
export const atlas=`<svg class="atlas" viewBox="0 0 560 590" role="img" aria-label="Distribution across all sixteen regions of Ghana">
<g fill="none" stroke="#7cb1cf" stroke-opacity=".28" stroke-dasharray="4 6"><circle cx="286" cy="289" r="268"/><circle cx="286" cy="289" r="212"/><circle cx="286" cy="289" r="145"/></g>${map}
<g fill="none" stroke="#ffc258" stroke-width="2.5"><path d="M345 464Q221 414 235 379T280 219T294 65M345 464Q270 391 224 395T166 201M345 464Q380 399 399 379M345 464Q287 441 229 515"/></g>
${[[345,464],[235,379],[280,219],[294,65],[224,395],[166,201],[399,379],[229,515]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#ffc258" stroke="#06172c" stroke-width="2"/>`).join('')}
<text x="365" y="473" fill="white" font-size="21" font-weight="700">Accra</text></svg>`
// Original, unbranded grocery illustrations in the colours of the carton mark.
export const goods=`<svg class="goods" viewBox="0 0 560 445" role="img" aria-label="Illustration of a carton of packaged goods">
<defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#fff" stroke-width="1.2"/></pattern></defs>
<path fill="#bb632b" d="M50 204l244-83 211 78-218 158z"/>
<g transform="rotate(-13 172 157)"><path fill="#ffb343" d="M110 78h115l-6 73 15 130-131 2 13-126z"/><path fill="#ff8d32" d="M110 78h115v14H110zM219 151l15 130h-22z"/><circle cx="167" cy="164" r="34" fill="#fff1c4"/><path d="M167 187q-37-8-25-36 30 4 25 36m3-11q-8-34 24-36 6 26-24 36" fill="#145971"/></g>
<g transform="rotate(8 291 140)"><path fill="#f9f4d9" d="M249 45h58v42q0 16 17 29 15 11 15 36v148H217V152q0-23 18-38 14-11 14-27z"/><path d="M296 46h11v41q0 16 17 29 15 11 15 36v148h-20V151q0-18-13-32-10-10-10-26z" fill="#d8dad2"/><rect x="245" y="22" width="65" height="32" rx="6" fill="#ff8b37"/><path fill="#307f98" d="M217 148h122v86H217z"/><circle cx="278" cy="191" r="26" fill="#ffcb5e"/><path d="M277 183q-2-25 24-21-7 19-24 21" fill="#f9f4d9"/></g>
<g transform="rotate(13 400 190)"><rect x="348" y="108" width="111" height="187" rx="8" fill="#ed6442"/><path fill="url(#hatch)" d="M348 123h111v48H348z"/><ellipse cx="403.5" cy="109" rx="55.5" ry="10" fill="#e5f4ff"/><ellipse cx="403.5" cy="109" rx="47" ry="6" fill="#9bb4cb"/></g>
<path fill="#ffc258" d="M50 204l236 64v158L69 351z"/><path fill="#e48a32" d="M286 268l219-69-20 153-199 74z"/>
<path fill="#ffe0a2" d="M50 204l236 64-43 58L14 251z"/><path fill="#ffb343" d="M286 268l219-69 42 49-219 80z"/>
<path stroke="#6f4727" stroke-width="4" fill="none" d="M378 362v-29m-8 12 8-12 9 7m12 15v-29m-8 12 8-12 9 7m-40 39 43-14"/></svg>`
export const cases=`<svg class="cases" viewBox="0 0 560 460" role="img" aria-label="Stacked wholesale cartons">
${[[77,115,'#6492af','#46799b','#25516f'],[237,116,'#ffda85','#ffb642','#c57828'],[156,161,'#ffe3a2','#ffc258','#e19133'],[155,7,'#d6eeff','#95bfdc','#588db6']].map(([x,y,a,b,c])=>`<g transform="translate(${x},${y})"><path fill="${a}" d="M0 65 126 0l122 65-122 63z"/><path fill="${b}" d="M0 65l126 63v141L0 205Z"/><path fill="${c}" d="M248 65l-122 63v141l122-64Z"/><path fill="#fff" opacity=".56" d="M48 90 172 24l27 15L75 104v46L48 136Z"/><path stroke="#123550" stroke-width="5" d="M148 184v44m8-48v44m11-49v44m7-49v44m13-51v44m9-49v44m10-49v44"/></g>`).join('')}</svg>`

// Monoline footer wordmark. Glyphs sit on a baseline at y=100 (x-height 40, ascender 0), drawn as single strokes.
const glyphs={
 b:[72,'M7 2V98M7 70A29 29 0 0 0 65 70A29 29 0 0 0 7 70'],
 o:[60,'M0 70A30 30 0 0 0 60 70A30 30 0 0 0 0 70'],
 x:[60,'M3 42 57 98M57 42 3 98'],
 f:[48,'M46 8C38-1 18 0 18 24V98M2 44H42'],
 r:[46,'M7 42V98M7 68C9 50 24 41 44 43'],
 l:[30,'M8 2V80C8 94 16 99 28 97'],
 e:[60,'M1 70H59A29 29 0 1 0 51 91'],
 s:[58,'M52 50C46 42 38 40 30 40 16 40 9 47 9 55 9 64 18 67 30 69 44 71 52 75 52 85 52 94 43 100 30 100 19 100 11 96 6 90']
}
export function wordmark(text){
 let x=0,out=''
 for(const ch of text){
  if(ch===' '){x+=28;continue}
  const [w,d]=glyphs[ch]
  out+=`<g transform="translate(${x} 0)"><g class="glyph" data-left="${x}" data-width="${w}"><path d="${d}"/></g></g>`
  x+=w+20
 }
 // Headroom above the letters is the box's airspace.
 return `<svg class="rally-word" viewBox="-14 -160 ${x+8} 280" role="img" aria-label="Box For Less">${out}</svg>`
}
