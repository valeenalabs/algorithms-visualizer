<script setup>
import { ref, inject, watch, computed, onMounted, onUnmounted } from 'vue'
import { useStepper } from '../composables/useStepper.js'
import StepControls from '../components/StepControls.vue'
import ExplainBox from '../components/ExplainBox.vue'

const lang = inject('lang')
const en = () => lang.value === 'en'
const stepper = useStepper()

const mode = ref('insert')
const inputVal = ref('')
const convention = ref(0)

function di(i) { return convention.value === 1 ? i + 1 : i }
function left(i) { return 2*i+1 }
function right(i) { return 2*i+2 }
function par(i) { return Math.floor((i-1)/2) }
function parentFormula(i) { return convention.value === 0 ? `⌊(${i}−1)/2⌋ = ${par(i)}` : `⌊${i+1}/2⌋ = ${Math.floor((i+1)/2)}` }

function randArr(n) { const s = new Set(); while (s.size < n) s.add(Math.floor(Math.random()*95)+1); return [...s] }
let arr = randArr(7)

function getArr() {
  if (inputVal.value.trim()) {
    const nums = inputVal.value.split(/[,\s]+/).map(Number).filter(x => !isNaN(x) && x >= 0)
    if (nums.length >= 4) return nums
  }
  return arr
}

function generate() { arr = randArr(7); inputVal.value = ''; rebuild() }
function useCustom() { rebuild() }

function pad(a, total) { const r = [...a]; while (r.length < total) r.push(null); return r }

// ── Step generators ──
function genInsertSteps() {
  const original = getArr(); const heap = []; const steps = []
  steps.push({ arr: [...original], heapSize: 0, hl: [], sw: [], cmp: [], so: [], rm: [], explain: {
    action: en() ? `Inserting [${original.join(', ')}] one at a time into an empty max-heap.` : `Insérer [${original.join(', ')}] un par un dans un tas-max vide.`,
    reasoning: en() ? `Each insertion: place at end (keep complete shape), then <span class="formula">sift-up</span> — compare with parent, swap if larger.` : `Chaque insertion : placer à la fin (garder forme complète), puis <span class="formula">sift-up</span> — comparer avec parent, échanger si plus grand.`
  }})

  for (const val of original) {
    heap.push(val)
    const insertIdx = heap.length - 1
    steps.push({ arr: pad([...heap], original.length), heapSize: heap.length, hl: [insertIdx], sw: [], cmp: [], so: [], rm: [], explain: {
      action: en() ? `Insert <strong>${val}</strong> at index ${di(insertIdx)}.` : `Insérer <strong>${val}</strong> à l'indice ${di(insertIdx)}.`,
      reasoning: en() ? `Placed at end to keep complete tree shape. Now check heap property upward.` : `Placé à la fin pour garder la forme complète. Vérifier la propriété du tas vers le haut.`
    }})

    let i = insertIdx
    while (i > 0) {
      const p = par(i)
      if (heap[i] > heap[p]) {
        steps.push({ arr: pad([...heap], original.length), heapSize: heap.length, hl: [i], sw: [], cmp: [p], so: [], rm: [], explain: {
          action: en() ? `Compare ${heap[i]} (idx ${di(i)}) with parent ${heap[p]} (idx ${di(p)}).` : `Comparer ${heap[i]} (idx ${di(i)}) avec parent ${heap[p]} (idx ${di(p)}).`,
          reasoning: `Parent = <span class="formula">${parentFormula(i)}</span>. <span class="compare">${heap[i]} > ${heap[p]}</span> → <span class="verdict">swap.</span>`
        }});
        [heap[i], heap[p]] = [heap[p], heap[i]]
        steps.push({ arr: pad([...heap], original.length), heapSize: heap.length, hl: [p], sw: [i], cmp: [], so: [], rm: [], explain: {
          action: en() ? `Swapped. ${heap[p]} now at index ${di(p)}.` : `Échangé. ${heap[p]} maintenant à l'indice ${di(p)}.`, reasoning: ''
        }})
        i = p
      } else {
        steps.push({ arr: pad([...heap], original.length), heapSize: heap.length, hl: [i], sw: [], cmp: [p], so: [], rm: [], explain: {
          action: en() ? `${heap[i]} ≤ parent ${heap[p]}. Sift-up done.` : `${heap[i]} ≤ parent ${heap[p]}. Sift-up terminé.`, reasoning: ''
        }})
        break
      }
    }
  }
  steps.push({ arr: pad([...heap], original.length), heapSize: heap.length, hl: [], sw: [], cmp: [], so: [], rm: [], explain: {
    action: en() ? `✓ Max-heap complete. Root = <strong>${heap[0]}</strong>.` : `✓ Tas-max complet. Racine = <strong>${heap[0]}</strong>.`,
    reasoning: en() ? `Each insert: <span class="formula">O(log n)</span>. Total: O(n log n). Build-heap achieves O(n) with bottom-up sift-down.` : `Chaque insertion : <span class="formula">O(log n)</span>. Total : O(n log n). La construction bas-en-haut atteint O(n).`
  }})
  return steps
}

function genExtractSteps() {
  const a = [...getArr()]; const n = a.length
  for (let i = Math.floor(n/2)-1; i >= 0; i--) siftDownMut(a, i, n)
  const steps = []
  steps.push({ arr: [...a], heapSize: n, hl: [0], sw: [], cmp: [], so: [], rm: [], explain: {
    action: en() ? `Valid max-heap. Root = <strong>${a[0]}</strong>. Extract it.` : `Tas-max valide. Racine = <strong>${a[0]}</strong>. L'extraire.`,
    reasoning: en() ? `Swap root with last element, shrink heap, then <span class="formula">sift-down</span> the new root.` : `Échanger la racine avec le dernier, réduire le tas, puis <span class="formula">sift-down</span> la nouvelle racine.`
  }})
  const extracted = a[0];
  [a[0], a[n-1]] = [a[n-1], a[0]]
  steps.push({ arr: [...a], heapSize: n-1, hl: [0], sw: [], cmp: [], so: [], rm: [n-1], explain: {
    action: en() ? `Swapped ${extracted} with ${a[0]}. Heap size → ${n-1}.` : `Échangé ${extracted} avec ${a[0]}. Taille → ${n-1}.`,
    reasoning: en() ? `${extracted} extracted (orange). Now sift-down ${a[0]} from root.` : `${extracted} extrait (orange). Percoler ${a[0]} depuis la racine.`
  }})
  // sift down with step recording
  let i = 0; const hs = n - 1
  while (true) {
    const l = left(i), r = right(i)
    let lg = i
    if (l < hs && a[l] > a[lg]) lg = l
    if (r < hs && a[r] > a[lg]) lg = r
    if (lg !== i) {
      const cmpArr = r < hs ? [l, r] : [l]
      steps.push({ arr: [...a], heapSize: hs, hl: [i], sw: [], cmp: cmpArr, so: [], rm: [n-1], explain: {
        action: en() ? `Sift-down: ${a[i]} at idx ${di(i)}, larger child = ${a[lg]} at idx ${di(lg)}.` : `Percolation : ${a[i]} à idx ${di(i)}, plus grand enfant = ${a[lg]} à idx ${di(lg)}.`,
        reasoning: `<span class="compare">${a[i]} < ${a[lg]}</span> → swap. ${en() ? 'Always swap with the larger child to avoid creating a new violation.' : 'Toujours échanger avec le plus grand enfant pour ne pas créer de nouvelle violation.'}`
      }});
      [a[i], a[lg]] = [a[lg], a[i]]; i = lg
    } else {
      steps.push({ arr: [...a], heapSize: hs, hl: [i], sw: [], cmp: [], so: [], rm: [n-1], explain: {
        action: en() ? `Sift-down done. ${a[i]} at idx ${di(i)} ≥ children.` : `Percolation terminée. ${a[i]} à idx ${di(i)} ≥ enfants.`,
        reasoning: `<span class="verdict">✓ Heap restored.</span> ${en() ? 'Extracted' : 'Extrait'}: <strong>${extracted}</strong>.`
      }})
      break
    }
  }
  return steps
}

function genBuildSteps() {
  const a = [...getArr()]; const n = a.length; const li = Math.floor(n/2)-1; const steps = []
  steps.push({ arr: [...a], heapSize: n, hl: [], sw: [], cmp: [], so: [], rm: [], explain: {
    action: en() ? `Build-heap (bottom-up) on [${a.join(', ')}]. Last internal node = index ${di(li)}.` : `Construction (bas-en-haut) sur [${a.join(', ')}]. Dernier nœud interne = indice ${di(li)}.`,
    reasoning: en() ? `Leaves (indices ≥ ${di(Math.floor(n/2))}) are trivial heaps. Start sifting from index ${di(li)} back to root.` : `Les feuilles (indices ≥ ${di(Math.floor(n/2))}) sont des tas triviaux. Percoler depuis l'indice ${di(li)} jusqu'à la racine.`
  }})
  for (let si = li; si >= 0; si--) {
    let i = si
    while (true) {
      const l = left(i), r = right(i); let lg = i
      if (l < n && a[l] > a[lg]) lg = l
      if (r < n && a[r] > a[lg]) lg = r
      if (lg !== i) {
        steps.push({ arr: [...a], heapSize: n, hl: [i], sw: [], cmp: r < n ? [l,r] : [l], so: [], rm: [], explain: {
          action: en() ? `Sift-down idx ${di(i)} (${a[i]}): swap with ${a[lg]} at idx ${di(lg)}.` : `Percolation idx ${di(i)} (${a[i]}) : échanger avec ${a[lg]} à idx ${di(lg)}.`,
          reasoning: `<span class="compare">${a[i]} < ${a[lg]}</span> → swap.`
        }});
        [a[i], a[lg]] = [a[lg], a[i]]; i = lg
      } else {
        if (si === i) steps.push({ arr: [...a], heapSize: n, hl: [i], sw: [], cmp: [], so: [], rm: [], explain: {
          action: en() ? `Idx ${di(i)} (${a[i]}): already ≥ children. Skip.` : `Idx ${di(i)} (${a[i]}) : déjà ≥ enfants. Passer.`, reasoning: '' }})
        break
      }
    }
  }
  steps.push({ arr: [...a], heapSize: n, hl: [], sw: [], cmp: [], so: [], rm: [], explain: {
    action: en() ? `✓ Max-heap built. Root = <strong>${a[0]}</strong>.` : `✓ Tas-max construit. Racine = <strong>${a[0]}</strong>.`,
    reasoning: en() ? `<strong>O(n)</strong>, not O(n log n). Total swaps ≤ <span class="formula">∑ k · n/2^(k+1) ≤ 2n</span>.` : `<strong>O(n)</strong>, pas O(n log n). Échanges totaux ≤ <span class="formula">∑ k · n/2^(k+1) ≤ 2n</span>.`
  }})
  return steps
}

function genSortSteps() {
  const a = [...getArr()]; const n = a.length
  for (let i = Math.floor(n/2)-1; i >= 0; i--) siftDownMut(a, i, n)
  const steps = []; const sorted = []
  steps.push({ arr: [...a], heapSize: n, hl: [], sw: [], cmp: [], so: [], rm: [], explain: {
    action: en() ? `Heap-sort: start with max-heap [${a.join(', ')}].` : `Tri par tas : commencer avec le tas-max [${a.join(', ')}].`,
    reasoning: en() ? `Repeatedly extract max (swap to end, sift-down).` : `Extraire le max répétitivement (échanger vers la fin, percoler).`
  }})
  let hs = n
  while (hs > 1) {
    const maxV = a[0];
    [a[0], a[hs-1]] = [a[hs-1], a[0]]; sorted.push(hs-1); hs--
    steps.push({ arr: [...a], heapSize: hs, hl: [0], sw: [], cmp: [], so: [...sorted], rm: [], explain: {
      action: en() ? `Extract ${maxV} → index ${di(hs)}. Heap size → ${hs}.` : `Extraire ${maxV} → indice ${di(hs)}. Taille → ${hs}.`,
      reasoning: ''
    }})
    let i = 0
    while (true) {
      const l = left(i), r = right(i); let lg = i
      if (l < hs && a[l] > a[lg]) lg = l
      if (r < hs && a[r] > a[lg]) lg = r
      if (lg !== i) {
        steps.push({ arr: [...a], heapSize: hs, hl: [i], sw: [], cmp: r < hs ? [l,r]:[l], so: [...sorted], rm: [], explain: {
          action: en() ? `Sift: ${a[i]} ↔ ${a[lg]}.` : `Perc. : ${a[i]} ↔ ${a[lg]}.`, reasoning: '' }});
        [a[i], a[lg]] = [a[lg], a[i]]; i = lg
      } else break
    }
  }
  sorted.push(0)
  steps.push({ arr: [...a], heapSize: 0, hl: [], sw: [], cmp: [], so: [...Array(n).keys()], rm: [], explain: {
    action: en() ? `✓ Sorted: [${a.join(', ')}].` : `✓ Trié : [${a.join(', ')}].`,
    reasoning: en() ? `Build O(n) + n extractions O(log n) each = <span class="formula">O(n log n)</span> total. In-place, not stable.` : `Construction O(n) + n extractions O(log n) chacune = <span class="formula">O(n log n)</span> total. Sur place, pas stable.`
  }})
  return steps
}

function siftDownMut(a, i, size) {
  while (true) { let lg = i; const l = left(i), r = right(i)
    if (l < size && a[l] > a[lg]) lg = l; if (r < size && a[r] > a[lg]) lg = r
    if (lg !== i) { [a[i], a[lg]] = [a[lg], a[i]]; i = lg } else break }
}

function rebuild() {
  const gen = { insert: genInsertSteps, extract: genExtractSteps, build: genBuildSteps, sort: genSortSteps }
  stepper.setSteps(gen[mode.value]())
}
function setMode(m) { mode.value = m; rebuild() }
watch(lang, rebuild)
onMounted(() => { rebuild(); document.addEventListener('keydown', onKey) })
onUnmounted(() => document.removeEventListener('keydown', onKey))
function onKey(e) { if (e.target.tagName==='INPUT') return; if (e.key==='ArrowRight'||e.key===' '){e.preventDefault();stepper.next()} if(e.key==='ArrowLeft'){e.preventDefault();stepper.prev()} }

// ── Heap tree SVG rendering (array-indexed) ──
function renderHeapSVG(step) {
  if (!step) return ''
  const a = step.arr; const hs = step.heapSize ?? a.filter(x=>x!==null).length
  const n = mode.value === 'sort' ? a.length : hs; if (n===0) return ''
  const W=600, R=18, h=Math.floor(Math.log2(n))+1, rH=Math.max(50,Math.min(66,260/h)), svgH=rH*h+28
  const pos={}
  for (let i=0;i<n;i++){if(a[i]===null)continue;const d=Math.floor(Math.log2(i+1)),p=i-(2**d-1),rc=2**d;pos[i]={x:W/(rc+1)*(p+1),y:20+d*rH}}
  let svg=`<svg viewBox="0 0 ${W} ${svgH}" style="display:block;width:100%">`
  for(let i=0;i<n;i++){if(!pos[i])continue;const l=left(i),r=right(i)
    if(l<n&&pos[l])svg+=`<line x1="${pos[i].x}" y1="${pos[i].y}" x2="${pos[l].x}" y2="${pos[l].y}" stroke="#26262f" stroke-width="1.5"/>`
    if(r<n&&pos[r])svg+=`<line x1="${pos[i].x}" y1="${pos[i].y}" x2="${pos[r].x}" y2="${pos[r].y}" stroke="#26262f" stroke-width="1.5"/>`}
  for(let i=0;i<n;i++){if(a[i]===null||!pos[i])continue
    let f='#19191f',s='#26262f',t='#e4e2ee'
    if(step.rm?.includes(i)){f='rgba(224,124,78,0.15)';s='#e07c4e';t='#e07c4e'}
    else if(step.so?.includes(i)){f='rgba(78,207,130,0.12)';s='#4ecf82';t='#4ecf82'}
    else if(step.sw?.includes(i)){f='rgba(91,168,224,0.15)';s='#5ba8e0';t='#5ba8e0'}
    else if(step.cmp?.includes(i)){f='rgba(224,201,78,0.12)';s='#e0c94e';t='#e0c94e'}
    else if(step.hl?.includes(i)){f='rgba(139,124,246,0.18)';s='#8b7cf6';t='#8b7cf6'}
    svg+=`<circle cx="${pos[i].x}" cy="${pos[i].y}" r="${R}" fill="${f}" stroke="${s}" stroke-width="1.5"/>`
    svg+=`<text x="${pos[i].x}" y="${pos[i].y}" text-anchor="middle" dominant-baseline="central" fill="${t}" font-family="DM Mono,monospace" font-size="12" font-weight="500">${a[i]}</text>`
    svg+=`<text x="${pos[i].x}" y="${pos[i].y+R+8}" text-anchor="middle" fill="#3a3a4a" font-family="DM Mono,monospace" font-size="8">${di(i)}</text>`}
  svg+='</svg>'; return svg
}
</script>

<template>
  <div class="viz-layout">
    <div class="viz-sidebar">
      <div class="sb-label">Mode</div>
      <button class="sb-btn" :class="{active:mode==='insert'}" @click="setMode('insert')">
        <span class="sb-title">{{ en() ? 'Insert (sift-up)' : 'Insertion (sift-up)' }}</span><span class="sb-sub">O(log n)</span></button>
      <button class="sb-btn" :class="{active:mode==='extract'}" @click="setMode('extract')">
        <span class="sb-title">{{ en() ? 'Extract-max' : 'Extraction-max' }}</span><span class="sb-sub">O(log n)</span></button>
      <button class="sb-btn" :class="{active:mode==='build'}" @click="setMode('build')">
        <span class="sb-title">{{ en() ? 'Build-heap' : 'Construction' }}</span><span class="sb-sub">O(n) bottom-up</span></button>
      <button class="sb-btn" :class="{active:mode==='sort'}" @click="setMode('sort')">
        <span class="sb-title">{{ en() ? 'Heap-sort' : 'Tri par tas' }}</span><span class="sb-sub">O(n log n)</span></button>
      <div class="sb-sep"></div>
      <div class="sb-input-card">
        <div class="sb-input-label">{{ en() ? 'Custom input' : 'Entrée perso' }}</div>
        <input class="sb-text-input" v-model="inputVal" placeholder="e.g. 35, 20, 41, 8">
        <div class="sb-row">
          <button class="sb-btn-secondary" @click="useCustom">{{ en() ? 'Use' : 'Utiliser' }}</button>
          <button class="sb-btn-primary" @click="generate">{{ en() ? 'Random' : 'Aléatoire' }}</button>
        </div>
      </div>
      <div class="sb-sep"></div>
      <div class="sb-input-label" style="padding:0 8px">{{ en() ? 'Index convention' : 'Convention d\'indices' }}</div>
      <div class="toggle-group">
        <button class="toggle-btn" :class="{active:convention===0}" @click="convention=0;rebuild()">0-indexed</button>
        <button class="toggle-btn" :class="{active:convention===1}" @click="convention=1;rebuild()">1-indexed</button>
      </div>
    </div>

    <div class="viz-main">
      <!-- Array -->
      <div v-if="stepper.current.value" class="array-track">
        <div v-for="(v, i) in stepper.current.value.arr" :key="i"
          class="cell" :class="{
            'null-cell': v===null,
            rm: stepper.current.value.rm?.includes(i),
            so: stepper.current.value.so?.includes(i),
            sw: stepper.current.value.sw?.includes(i),
            cmp: stepper.current.value.cmp?.includes(i),
            hl: stepper.current.value.hl?.includes(i),
          }">{{ v === null ? '—' : v }}<span class="ci">{{ di(i) }}</span></div>
      </div>
      <!-- Tree SVG -->
      <div class="svg-wrap" v-if="stepper.current.value" v-html="renderHeapSVG(stepper.current.value)"></div>
      <ExplainBox :step="stepper.current.value" :stepIdx="stepper.idx.value" :total="stepper.total.value" />
      <StepControls :stepper="stepper" />
    </div>

    <div class="viz-panel">
      <div class="panel-title">{{ en() ? 'Reference' : 'Référence' }}</div>
      <div class="teach-card">
        <h4>{{ en() ? 'Index Formulas' : 'Formules d\'indices' }} ({{ convention === 0 ? '0-indexed' : '1-indexed' }})</h4>
        <div class="formula-row"><span class="fl">{{ en() ? 'Left child' : 'Enfant G' }}</span><span class="fv">{{ convention===0 ? '2i + 1' : '2i' }}</span></div>
        <div class="formula-row"><span class="fl">{{ en() ? 'Right child' : 'Enfant D' }}</span><span class="fv">{{ convention===0 ? '2i + 2' : '2i + 1' }}</span></div>
        <div class="formula-row"><span class="fl">Parent</span><span class="fv">{{ convention===0 ? '⌊(i−1)/2⌋' : '⌊i/2⌋' }}</span></div>
        <div class="formula-row"><span class="fl">{{ en() ? 'Last internal' : 'Dernier interne' }}</span><span class="fv">{{ convention===0 ? '⌊n/2⌋ − 1' : '⌊n/2⌋' }}</span></div>
      </div>
      <div class="teach-card">
        <h4>{{ en() ? 'Complexity' : 'Complexité' }}</h4>
        <div class="cx-line"><span class="cl">Insert</span><span class="cv">O(log n)</span></div>
        <div class="cx-line"><span class="cl">Extract-max</span><span class="cv">O(log n)</span></div>
        <div class="cx-line"><span class="cl">Build-heap</span><span class="cv">O(n)</span></div>
        <div class="cx-line"><span class="cl">Heap-sort</span><span class="cv">O(n log n)</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Height' : 'Hauteur' }}</span><span class="cv">⌊log₂ n⌋</span></div>
      </div>
      <div class="teach-card">
        <h4>{{ en() ? 'Why O(n) for build-heap?' : 'Pourquoi O(n) pour construire ?' }}</h4>
        <p>{{ en() ? 'Most nodes are leaves (≈ n/2) → 0 work. Level k from bottom: ~n/2^(k+1) nodes × at most k swaps. Sum converges to ≤ 2n.' : 'La plupart des nœuds sont des feuilles (≈ n/2) → 0 travail. Niveau k du bas : ~n/2^(k+1) nœuds × au plus k échanges. La somme converge à ≤ 2n.' }}</p>
      </div>
      <div class="teach-card">
        <h4>{{ en() ? 'Sift-down: why the larger child?' : 'Sift-down : pourquoi le plus grand enfant ?' }}</h4>
        <p>{{ en() ? 'If X has children 50 and 30, and X=10: swapping with 30 → parent=30 but child 50 > 30 (still broken). Swapping with 50 → parent=50, both children ≤ 50. ✓' : 'Si X a les enfants 50 et 30, et X=10 : échanger avec 30 → parent=30 mais enfant 50 > 30 (toujours cassé). Échanger avec 50 → parent=50, les deux ≤ 50. ✓' }}</p>
      </div>
    </div>
  </div>
</template>
