
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import test from 'node:test'

for (const route of ['', 'about', 'products', 'services', 'partner', 'contact']) {
  test('/'+route+' renders with its local media and scripts', ()=>{
    const html=readFileSync(join('dist',route,'index.html'),'utf8')
    assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length,1)
    for(const match of html.matchAll(/<(?:img|script|image)\b[^>]*\b(?:src|href)="(\/[^"#?]+)"[^>]*>/g)) {
      const resource=decodeURIComponent(match[1])
      assert(existsSync(join('dist',resource)),resource)
    }
    assert(!html.includes('partners.png'),'Partner review image must stay out of this public build')
  })
}
test('public Products & Brands keeps the globe and all twenty products', ()=>{
  const html=readFileSync('dist/products/index.html','utf8')
  assert.match(html,/From Lebanon\.<br><em>Across Ghana\./)
  assert.equal([...html.matchAll(/<dt>/g)].length,20)
  assert(!html.includes('route-globe-controls'))
  assert(existsSync('dist/globe-blue-marble.webp'))
})
test('Barista uses the logo in the public build',()=>{
  const html=readFileSync('dist/index.html','utf8')
  assert(html.includes('/brands/Barista.png'))
  assert(!html.includes('barista-instant-cappuccino.webp'))
})

for(const route of ['', 'about', 'partner']) {
  test('/'+route+' publishes exactly the 22 cleared partners',()=>{
    const html=readFileSync(join('dist',route,'index.html'),'utf8')
    const section=html.match(/<section class="business-partners">.*?<\/section>/s)?.[0] || ''
    assert.equal([...section.matchAll(/<li>/g)].length,22)
    assert.match(section,/\/partner-logos\/carrefour\.jpg/)
    assert.doesNotMatch(section,/shop.?rite/i)
  })
}
test('publishes only dedicated partner assets, not review files',()=>{
  assert(existsSync('dist/partner-logos/approved-sprite.png'))
  assert(existsSync('dist/partner-logos/carrefour.jpg'))
  assert(!existsSync('dist/pending.json'))
  assert(!existsSync('dist/partners.png'))
  assert(!existsSync('dist/review'))
  assert.match(readFileSync('dist/content.css','utf8'),/\/partner-logos\/approved-sprite\.png/)
})
