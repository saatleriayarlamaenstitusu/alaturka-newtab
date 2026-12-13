/**
 * Not için küçük markdown: başlık (#, ##, ###), kalın, italik, üstü
 * çizili, satır içi kod, madde (-, *), numaralı liste ve kutucuk
 * (`- [ ]`, `- [x]`).
 *
 * Kütüphane yok: notun istediği bu kadar ve tam bir markdown
 * ayrıştırıcısı eklentiyi şişirirdi. Metin ÖNCE kaçışlanır, etiketleri
 * yalnızca aşağıdaki desenler üretir — kullanıcının yazdığı HTML
 * çalışmaz, düz metin olarak görünür.
 *
 * Kutucuklar `data-line` taşır: tıklanınca kaynakta hangi satırın
 * değişeceği oradan bulunur.
 */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/~~(.+?)~~/g, '<s>$1</s>')
  .replace(/(^|[^*\w])[*_](?!\s)(.+?)(?<!\s)[*_](?![*\w])/g, '$1<em>$2</em>')

const TASK = /^\s*[-*]\s+\[( |x|X)\]\s?(.*)$/
const BULLET = /^\s*[-*]\s+(.*)$/
const NUMBER = /^\s*\d+[.)]\s+(.*)$/
const HEADING = /^(#{1,3})\s+(.*)$/

export function renderNote(src) {
  const out = []
  let list = null // açık liste etiketi: 'ul' | 'ol'
  const close = () => { if (list) out.push(`</${list}>`); list = null }
  const open = (tag) => { if (list !== tag) { close(); out.push(`<${tag}>`); list = tag } }

  src.split('\n').forEach((line, i) => {
    let m
    if ((m = line.match(TASK))) {
      open('ul')
      const done = m[1] !== ' '
      out.push(`<li class="task${done ? ' done' : ''}"><input type="checkbox" data-line="${i}"${done ? ' checked' : ''} aria-label="Yapıldı"><span>${inline(m[2])}</span></li>`)
    } else if ((m = line.match(BULLET))) {
      open('ul'); out.push(`<li>${inline(m[1])}</li>`)
    } else if ((m = line.match(NUMBER))) {
      open('ol'); out.push(`<li>${inline(m[1])}</li>`)
    } else if ((m = line.match(HEADING))) {
      close(); out.push(`<h${m[1].length + 2}>${inline(m[2])}</h${m[1].length + 2}>`)
    } else if (!line.trim()) {
      close(); out.push('<div class="gap"></div>')
    } else {
      close(); out.push(`<p>${inline(line)}</p>`)
    }
  })
  close()
  return out.join('')
}

/** `i`. satırdaki kutucuğu çevirir. */
export function toggleTask(src, i) {
  const lines = src.split('\n')
  lines[i] = lines[i].replace(/\[( |x|X)\]/, (_, c) => (c === ' ' ? '[x]' : '[ ]'))
  return lines.join('\n')
}
