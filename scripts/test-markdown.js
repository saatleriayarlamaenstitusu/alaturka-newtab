// node scripts/test-markdown.js — not işleyicisinin sınaması.
import assert from 'node:assert/strict'
import { renderNote, toggleTask } from '../src/lib/markdown.js'

const html = renderNote('# Başlık\n- [ ] a\n- [x] **b**\n*i* snake_case_ad 2*3*4\n<b>x</b>')
assert.match(html, /<h3>Başlık<\/h3>/)
assert.match(html, /data-line="1" aria/)
assert.match(html, /data-line="2" checked.*<strong>b<\/strong>/)
assert.match(html, /<em>i<\/em> snake_case_ad 2\*3\*4/)
assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/) // HTML çalışmaz
assert.equal(toggleTask('- [ ] a\n- [x] b', 0), '- [x] a\n- [x] b')
assert.equal(toggleTask('- [ ] a\n- [x] b', 1), '- [ ] a\n- [ ] b')
console.log('markdown: tamam')
