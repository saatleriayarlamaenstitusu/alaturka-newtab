<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { settings, state } from '@/lib/settings'
import { renderNote, toggleTask } from '@/lib/markdown'

/**
 * Not.
 *
 * Tek bir metin kutusu; kaydet düğmesi yok — yazdığın an ayarlarla
 * birlikte saklanıyor. "Kaydet"e basmayı unutup kaybetmek, bir yeni
 * sekme defterinde olabilecek en kötü şey.
 *
 * Kutunun BOYU da ayarın parçası: köşesinden çekip büyüttüğün yükseklik
 * bir sonraki sekmede de aynı geliyor. Tarayıcı `resize` için olay
 * vermiyor, bu yüzden kutu kendi `ResizeObserver`ıyla izleniyor.
 */
const box = ref(null)
/**
 * Yazarken düz metin, bırakınca işlenmiş hâli (`lib/markdown.js`).
 * Kutu DOM'dan çıkarılmaz, gizlenir: boy gözlemcisi ona bağlı.
 */
const editing = ref(false)
const html = computed(() => renderNote(settings.note))
const showPreview = computed(() => !editing.value && settings.note.trim())

async function edit() {
  editing.value = true
  await nextTick()
  box.value?.focus()
}

/** Kutucuk düzenlemeye geçmeden işaretlenir; asıl iş liste olarak kullanmak. */
function onPreviewClick(e) {
  const line = e.target.dataset?.line
  if (line != null) { settings.note = toggleTask(settings.note, +line); return }
  if (getSelection()?.toString()) return // metin seçiyor, kopyalayacak
  edit()
}
let ro = null
let save = 0
/** Kayıtlı boyu UYGULAMAK da gözlemciyi tetikliyor; o tik sayılmaz. */
let selfSet = false

function apply() {
  if (!box.value || !settings.noteHeight) return
  if (Math.round(box.value.getBoundingClientRect().height) === settings.noteHeight) return
  selfSet = true
  box.value.style.height = `${settings.noteHeight}px`
}

/**
 * Kayıtlı boy İZLENEREK uygulanır, bir kez okunarak değil.
 *
 * Ayarlar depodan EŞZAMANSIZ geliyor (`loadSettings`) ve uygulamanın
 * `onMounted`ı çocuklarınkinden SONRA çalışıyor: bu bileşen
 * kurulurken `noteHeight` hâlâ varsayılan 0 oluyordu.
 */
watch(() => settings.noteHeight, apply)

onMounted(() => {
  apply()
  ro = new ResizeObserver(([e]) => {
    // Ayarlar henüz gelmeden gelen ilk ölçüm VARSAYILAN boydur;
    // kaydedilirse kullanıcının kayıtlı boyunu eziyor (ölçüldü: 260
    // kaydedildi, sayfa 82 ile açıldı ve 82'yi geri yazdı).
    if (!state.ready) return
    if (selfSet) { selfSet = false; return }
    const h = Math.round(e.contentRect.height)
    if (!h || h === settings.noteHeight) return
    // Yazarken de tetikleniyor (içerik uzayınca); yazma bitene kadar
    // beklemek hem yazmayı hem depoyu rahat bırakıyor.
    clearTimeout(save)
    save = setTimeout(() => { settings.noteHeight = h }, 400)
  })
  ro.observe(box.value)
})

onBeforeUnmount(() => { ro?.disconnect(); clearTimeout(save) })
</script>

<template>
  <div
    v-if="showPreview"
    class="md"
    tabindex="0"
    role="button"
    aria-label="Notu düzenle"
    :style="settings.noteHeight ? { minHeight: `${settings.noteHeight}px` } : null"
    @click="onPreviewClick"
    @keydown.enter.self.prevent="edit"
    v-html="html"
  />
  <textarea
    v-show="!showPreview"
    ref="box"
    v-model="settings.note"
    class="nt"
    rows="4"
    spellcheck="false"
    placeholder="Bir şeyler yaz… (# başlık, **kalın**, *italik*, - [ ] yapılacak)"
    aria-label="Not"
    @focus="editing = true"
    @blur="editing = false"
  />
</template>

<style scoped>
.nt {
  width: 100%;
  resize: vertical;
  min-height: 4.5rem;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.8rem;
  line-height: 1.6;
  outline: none;
}

.nt::placeholder { color: var(--text-muted); opacity: 0.7; }

.md {
  font-size: 0.8rem;
  line-height: 1.6;
  color: var(--text);
  cursor: text;
  overflow-wrap: anywhere;
  outline: none;
}
.md:focus-visible { box-shadow: 0 0 0 1px var(--text-muted); border-radius: 4px; }
.md :deep(p), .md :deep(ul), .md :deep(ol) { margin: 0; }
.md :deep(ul), .md :deep(ol) { padding-inline-start: 1.1rem; }
.md :deep(h3), .md :deep(h4), .md :deep(h5) { margin: 0.2rem 0 0.1rem; line-height: 1.3; }
.md :deep(h3) { font-size: 1.05rem; font-weight: 600; }
.md :deep(h4) { font-size: 0.92rem; font-weight: 600; }
.md :deep(h5) { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
.md :deep(.gap) { height: 0.5rem; }
.md :deep(code) { font-family: ui-monospace, monospace; font-size: 0.9em; padding: 0 0.25em; border-radius: 3px; background: color-mix(in srgb, var(--text) 10%, transparent); }
.md :deep(li.task) { list-style: none; margin-inline-start: -1.1rem; display: flex; gap: 0.45rem; align-items: baseline; }
.md :deep(li.task input) { margin: 0; accent-color: var(--accent-ui); cursor: pointer; transform: translateY(0.1em); }
.md :deep(li.task.done span) { color: var(--text-muted); text-decoration: line-through; }
</style>
