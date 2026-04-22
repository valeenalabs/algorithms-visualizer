<script setup>
import { ref, inject, watch, computed, onMounted, onUnmounted } from 'vue'
import { useStepper } from '../composables/useStepper.js'
import StepControls from '../components/StepControls.vue'
import ExplainBox from '../components/ExplainBox.vue'

const lang = inject('lang')
const en = () => lang.value === 'en'
const stepper = useStepper()

const method = ref('chain')
const inputVal = ref('4371, 1323, 6173, 4199, 4344, 9679, 1989')
const tableSize = ref(10)

function getValues() {
  return inputVal.value.split(/[,\s]+/).map(Number).filter(x => !isNaN(x) && x >= 0)
}

// ── Hash functions ──
function h1(key, N) { return key % N }
function h2(key, N) {
  const R = largestPrimeLessThan(N)
  return R - (key % R)
}
function largestPrimeLessThan(n) {
  for (let i = n - 1; i >= 2; i--) { if (isPrime(i)) return i }
  return 1
}
function isPrime(n) {
  if (n < 2) return false
  for (let i = 2; i * i <= n; i++) { if (n % i === 0) return false }
  return true
}

// ── Step generators ──
// Each step: { table (array or array of arrays), probing (array of indices), placed (index), hl (index), explain }
// For chaining: table is array of arrays
// For open addressing: table is array of {val, state} where state = 'empty'|'active'|'deleted'

function genChainSteps() {
  const N = tableSize.value
  const vals = getValues()
  const table = Array.from({ length: N }, () => [])
  const steps = []

  steps.push({ type: 'chain', table: cloneChainTable(table), probing: [], placed: -1, hl: -1, newNode: null, explain: {
    action: en() ? `Hash table with chaining. Size N = ${N}. h(k) = k mod ${N}.` : `Table de hachage avec chaînage. Taille N = ${N}. h(k) = k mod ${N}.`,
    reasoning: en()
      ? `Each index stores a <span class="formula">linked list</span> of all keys that hash to that index. Collisions are resolved by appending to the list. Average case O(1) if load factor λ = n/N stays bounded.`
      : `Chaque indice stocke une <span class="formula">liste chaînée</span> de toutes les clés ayant le même hash. Les collisions sont résolues en ajoutant à la liste. Cas moyen O(1) si le facteur de charge λ = n/N reste borné.`
  }})

  for (const key of vals) {
    const idx = h1(key, N)
    const collision = table[idx].length > 0

    steps.push({ type: 'chain', table: cloneChainTable(table), probing: [idx], placed: -1, hl: idx, newNode: key, explain: {
      action: en() ? `Insert <strong>${key}</strong>: h(${key}) = ${key} mod ${N} = <strong>${idx}</strong>.` : `Insérer <strong>${key}</strong> : h(${key}) = ${key} mod ${N} = <strong>${idx}</strong>.`,
      reasoning: collision
        ? (en() ? `<span class="compare">Collision!</span> Index ${idx} already has [${table[idx].join(', ')}]. Add ${key} to the front of the chain.` : `<span class="compare">Collision !</span> L'indice ${idx} contient déjà [${table[idx].join(', ')}]. Ajouter ${key} en tête de la chaîne.`)
        : (en() ? `Index ${idx} is empty. Insert ${key} as the first element.` : `L'indice ${idx} est vide. Insérer ${key} comme premier élément.`)
    }})

    table[idx].unshift(key) // insert at front (O(1))

    steps.push({ type: 'chain', table: cloneChainTable(table), probing: [], placed: idx, hl: -1, newNode: key, explain: {
      action: en() ? `${key} placed at index ${idx}. Chain: [${table[idx].join(' → ')}].` : `${key} placé à l'indice ${idx}. Chaîne : [${table[idx].join(' → ')}].`,
      reasoning: en()
        ? `Load factor λ = ${vals.indexOf(key) + 1}/${N} = ${((vals.indexOf(key) + 1) / N).toFixed(2)}. ${collision ? '<span class="warn">With chaining, λ can exceed 1, but performance degrades.</span>' : ''}`
        : `Facteur de charge λ = ${vals.indexOf(key) + 1}/${N} = ${((vals.indexOf(key) + 1) / N).toFixed(2)}. ${collision ? '<span class="warn">Avec chaînage, λ peut dépasser 1, mais les performances se dégradent.</span>' : ''}`
    }})
  }

  steps.push({ type: 'chain', table: cloneChainTable(table), probing: [], placed: -1, hl: -1, newNode: null, explain: {
    action: en() ? `✓ All ${vals.length} keys inserted. Final λ = ${(vals.length / N).toFixed(2)}.` : `✓ Les ${vals.length} clés sont insérées. λ final = ${(vals.length / N).toFixed(2)}.`,
    reasoning: en()
      ? `<strong>Chaining:</strong> avg search/insert = <span class="formula">O(1 + λ)</span>. Worst case = <span class="formula">O(n)</span> (all keys hash to same index). Deletion is easy — just remove from the linked list.`
      : `<strong>Chaînage :</strong> recherche/insertion moy. = <span class="formula">O(1 + λ)</span>. Pire cas = <span class="formula">O(n)</span> (toutes les clés au même indice). Suppression facile — retirer de la liste chaînée.`
  }})

  return steps
}

function genOpenAddressingSteps(probeType) {
  const N = tableSize.value
  const vals = getValues()
  const table = Array.from({ length: N }, () => ({ val: null, state: 'empty' }))
  const steps = []
  const probeName = { linear: en() ? 'Linear probing' : 'Sondage linéaire', quadratic: en() ? 'Quadratic probing' : 'Sondage quadratique', double: en() ? 'Double hashing' : 'Double hachage' }[probeType]
  const R = largestPrimeLessThan(N)

  const probeFormula = {
    linear: `h(k, i) = (h₁(k) + i) mod ${N}`,
    quadratic: `h(k, i) = (h₁(k) + i²) mod ${N}`,
    double: `h(k, i) = (h₁(k) + i·h₂(k)) mod ${N}, h₂(k) = ${R} − (k mod ${R})`,
  }[probeType]

  steps.push({ type: 'open', table: cloneOpenTable(table), probing: [], placed: -1, hl: -1, explain: {
    action: en() ? `${probeName}. Size N = ${N}. ${probeFormula}.` : `${probeName}. Taille N = ${N}. ${probeFormula}.`,
    reasoning: en()
      ? `Open addressing stores all keys directly in the table (no chains). On collision, we probe the next slot using the formula above. Requires <span class="formula">λ ≤ 0.5</span> for quadratic probing guarantee (with N prime).`
      : `L'adressage ouvert stocke toutes les clés directement dans la table (pas de chaînes). En cas de collision, on sonde le prochain emplacement. Nécessite <span class="formula">λ ≤ 0.5</span> pour la garantie du sondage quadratique (N premier).`
  }})

  for (let ki = 0; ki < vals.length; ki++) {
    const key = vals[ki]
    const h1Val = h1(key, N)
    const h2Val = probeType === 'double' ? h2(key, N) : 0
    const probed = []
    let placed = false

    for (let i = 0; i < N; i++) {
      let idx
      if (probeType === 'linear') idx = (h1Val + i) % N
      else if (probeType === 'quadratic') idx = (h1Val + i * i) % N
      else idx = (h1Val + i * h2Val) % N

      probed.push(idx)

      if (table[idx].state === 'empty' || table[idx].state === 'deleted') {
        // Show probe sequence
        if (i > 0) {
          steps.push({ type: 'open', table: cloneOpenTable(table), probing: [...probed], placed: -1, hl: idx, explain: {
            action: en() ? `Insert ${key}: h₁(${key}) = ${h1Val}${probeType === 'double' ? `, h₂(${key}) = ${h2Val}` : ''}. Probe #${i}: index ${idx}.` : `Insérer ${key} : h₁(${key}) = ${h1Val}${probeType === 'double' ? `, h₂(${key}) = ${h2Val}` : ''}. Sonde #${i} : indice ${idx}.`,
            reasoning: en()
              ? `Previous slots were occupied: [${probed.slice(0, -1).join(', ')}]. ${probeType === 'linear' ? `Try (${h1Val} + ${i}) mod ${N} = ${idx}.` : probeType === 'quadratic' ? `Try (${h1Val} + ${i}²) mod ${N} = (${h1Val} + ${i*i}) mod ${N} = ${idx}.` : `Try (${h1Val} + ${i}·${h2Val}) mod ${N} = ${idx}.`} <span class="verdict">Slot ${idx} is ${table[idx].state} → place here.</span>`
              : `Les emplacements précédents étaient occupés : [${probed.slice(0, -1).join(', ')}]. ${probeType === 'linear' ? `Essayer (${h1Val} + ${i}) mod ${N} = ${idx}.` : probeType === 'quadratic' ? `Essayer (${h1Val} + ${i}²) mod ${N} = (${h1Val} + ${i*i}) mod ${N} = ${idx}.` : `Essayer (${h1Val} + ${i}·${h2Val}) mod ${N} = ${idx}.`} <span class="verdict">Emplacement ${idx} est ${table[idx].state} → placer ici.</span>`
          }})
        } else {
          steps.push({ type: 'open', table: cloneOpenTable(table), probing: [idx], placed: -1, hl: idx, explain: {
            action: en() ? `Insert <strong>${key}</strong>: h₁(${key}) = ${key} mod ${N} = <strong>${idx}</strong>.` : `Insérer <strong>${key}</strong> : h₁(${key}) = ${key} mod ${N} = <strong>${idx}</strong>.`,
            reasoning: en() ? `<span class="verdict">Slot ${idx} is empty → place directly.</span> No collision.` : `<span class="verdict">Emplacement ${idx} est vide → placer directement.</span> Pas de collision.`
          }})
        }

        table[idx] = { val: key, state: 'active' }
        steps.push({ type: 'open', table: cloneOpenTable(table), probing: [], placed: idx, hl: -1, explain: {
          action: en() ? `${key} placed at index ${idx}. (${i} collision${i !== 1 ? 's' : ''})` : `${key} placé à l'indice ${idx}. (${i} collision${i !== 1 ? 's' : ''})`,
          reasoning: en() ? `λ = ${ki + 1}/${N} = ${((ki + 1) / N).toFixed(2)}.` : `λ = ${ki + 1}/${N} = ${((ki + 1) / N).toFixed(2)}.`
        }})
        placed = true
        break
      } else {
        // Collision
        if (i === 0) {
          steps.push({ type: 'open', table: cloneOpenTable(table), probing: [idx], placed: -1, hl: idx, explain: {
            action: en() ? `Insert <strong>${key}</strong>: h₁(${key}) = ${key} mod ${N} = ${idx}.` : `Insérer <strong>${key}</strong> : h₁(${key}) = ${key} mod ${N} = ${idx}.`,
            reasoning: en() ? `<span class="compare">Collision!</span> Index ${idx} is occupied by ${table[idx].val}. Start probing...` : `<span class="compare">Collision !</span> L'indice ${idx} est occupé par ${table[idx].val}. Commencer le sondage...`
          }})
        }
      }
    }
    if (!placed) {
      steps.push({ type: 'open', table: cloneOpenTable(table), probing: [], placed: -1, hl: -1, explain: {
        action: en() ? `<span class="warn">Failed to insert ${key} — table full or probing cycle!</span>` : `<span class="warn">Échec de l'insertion de ${key} — table pleine ou cycle de sondage !</span>`,
        reasoning: ''
      }})
    }
  }

  const states = table.map(s => s.state)
  steps.push({ type: 'open', table: cloneOpenTable(table), probing: [], placed: -1, hl: -1, explain: {
    action: en() ? `✓ Done. Final λ = ${(vals.length / N).toFixed(2)}.` : `✓ Terminé. λ final = ${(vals.length / N).toFixed(2)}.`,
    reasoning: probeType === 'linear'
      ? (en() ? `<span class="warn">Linear probing</span> causes <strong>primary clustering</strong> — long runs of occupied slots attract more collisions. But it has good cache performance (sequential memory access).` : `<span class="warn">Sondage linéaire</span> cause le <strong>regroupement primaire</strong> — les longues séries occupées attirent plus de collisions. Mais bonne performance cache (accès mémoire séquentiel).`)
      : probeType === 'quadratic'
      ? (en() ? `<span class="verdict">Quadratic probing</span> avoids primary clustering. With N prime and λ ≤ 0.5, insertion is <span class="formula">guaranteed</span>. Proof: the first ⌊N/2⌋ probes hit distinct slots.` : `<span class="verdict">Sondage quadratique</span> évite le regroupement primaire. Avec N premier et λ ≤ 0.5, l'insertion est <span class="formula">garantie</span>. Preuve : les ⌊N/2⌋ premières sondes touchent des emplacements distincts.`)
      : (en() ? `<span class="verdict">Double hashing</span> avoids both primary and secondary clustering. The step size h₂(k) varies per key, so different keys with the same h₁ take different probe paths.` : `<span class="verdict">Double hachage</span> évite le regroupement primaire et secondaire. Le pas h₂(k) varie par clé, donc des clés avec le même h₁ suivent des chemins différents.`)
  }})

  return steps
}

function cloneChainTable(t) { return t.map(chain => [...chain]) }
function cloneOpenTable(t) { return t.map(s => ({ ...s })) }

function rebuild() {
  if (method.value === 'chain') stepper.setSteps(genChainSteps())
  else if (method.value === 'linear') stepper.setSteps(genOpenAddressingSteps('linear'))
  else if (method.value === 'quadratic') stepper.setSteps(genOpenAddressingSteps('quadratic'))
  else stepper.setSteps(genOpenAddressingSteps('double'))
}

function setMethod(m) { method.value = m; rebuild() }
watch(lang, rebuild)
onMounted(() => { rebuild(); document.addEventListener('keydown', onKey) })
onUnmounted(() => document.removeEventListener('keydown', onKey))
function onKey(e) {
  if (e.target.tagName === 'INPUT') return
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); stepper.next() }
  if (e.key === 'ArrowLeft') { e.preventDefault(); stepper.prev() }
}
</script>

<template>
  <div class="viz-layout">
    <div class="viz-sidebar">
      <div class="sb-label">{{ en() ? 'Collision method' : 'Méthode de collision' }}</div>
      <button class="sb-btn" :class="{ active: method === 'chain' }" @click="setMethod('chain')">
        <span class="sb-title">{{ en() ? 'Chaining' : 'Chaînage' }}</span>
        <span class="sb-sub">{{ en() ? 'Linked lists at each index' : 'Listes chaînées par indice' }}</span>
      </button>
      <button class="sb-btn" :class="{ active: method === 'linear' }" @click="setMethod('linear')">
        <span class="sb-title">{{ en() ? 'Linear probing' : 'Sondage linéaire' }}</span>
        <span class="sb-sub">h(k,i) = (h₁(k) + i) mod N</span>
      </button>
      <button class="sb-btn" :class="{ active: method === 'quadratic' }" @click="setMethod('quadratic')">
        <span class="sb-title">{{ en() ? 'Quadratic probing' : 'Sondage quadratique' }}</span>
        <span class="sb-sub">h(k,i) = (h₁(k) + i²) mod N</span>
      </button>
      <button class="sb-btn" :class="{ active: method === 'double' }" @click="setMethod('double')">
        <span class="sb-title">{{ en() ? 'Double hashing' : 'Double hachage' }}</span>
        <span class="sb-sub">h(k,i) = (h₁ + i·h₂) mod N</span>
      </button>

      <div class="sb-sep"></div>
      <div class="sb-input-card">
        <div class="sb-input-label">{{ en() ? 'Keys to insert' : 'Clés à insérer' }}</div>
        <input class="sb-text-input" v-model="inputVal" @change="rebuild" placeholder="e.g. 4371, 1323, 6173">
      </div>
      <div class="sb-input-card">
        <div class="sb-input-label">{{ en() ? 'Table size N' : 'Taille N' }}</div>
        <div class="sb-row">
          <input class="sb-number-input" type="number" min="5" max="23" v-model.number="tableSize" style="width:52px">
          <button class="sb-btn-primary" @click="rebuild">{{ en() ? 'Rebuild' : 'Reconstruire' }}</button>
        </div>
        <div class="sb-hint" v-if="!isPrime(tableSize)" style="color:var(--orange)">
          {{ en() ? '⚠ N should be prime for quadratic probing guarantee.' : '⚠ N devrait être premier pour la garantie du sondage quadratique.' }}
        </div>
      </div>
    </div>

    <div class="viz-main">
      <!-- Render hash table -->
      <div class="section-title">{{ en() ? 'Hash Table' : 'Table de hachage' }} (N = {{ tableSize }})</div>
      <div v-if="stepper.current.value" class="hash-table-wrap" style="background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:12px 14px;overflow-y:auto;max-height:320px">
        <template v-if="stepper.current.value.type === 'chain'">
          <div class="hash-table">
            <div v-for="(chain, i) in stepper.current.value.table" :key="i" class="hash-row">
              <span class="hash-idx">[{{ i }}]</span>
              <div class="hash-chain">
                <template v-if="chain.length === 0">
                  <span class="hash-chain-nil">∅</span>
                </template>
                <template v-else>
                  <span
                    v-for="(val, j) in chain" :key="j"
                    class="hash-chain-node"
                    :class="{
                      hl: stepper.current.value.hl === i && j === 0 && stepper.current.value.newNode === val,
                      placed: stepper.current.value.placed === i && j === 0
                    }"
                  >{{ val }}</span>
                  <span class="hash-chain-arrow" v-if="chain.length > 0">→ ∅</span>
                </template>
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="hash-table">
            <div v-for="(slot, i) in stepper.current.value.table" :key="i" class="hash-row">
              <span class="hash-idx">[{{ i }}]</span>
              <div
                class="hash-slot"
                :class="{
                  empty: slot.state === 'empty',
                  deleted: slot.state === 'deleted',
                  probing: stepper.current.value.probing.includes(i) && stepper.current.value.placed !== i && stepper.current.value.hl !== i,
                  hl: stepper.current.value.hl === i,
                  placed: stepper.current.value.placed === i,
                }"
              >
                {{ slot.state === 'empty' ? (en() ? 'EMPTY' : 'VIDE') : slot.state === 'deleted' ? 'DELETED' : slot.val }}
              </div>
            </div>
          </div>
        </template>
      </div>

      <ExplainBox :step="stepper.current.value" :stepIdx="stepper.idx.value" :total="stepper.total.value" />
      <StepControls :stepper="stepper" />
    </div>

    <div class="viz-panel">
      <div class="panel-title">{{ en() ? 'Reference' : 'Référence' }}</div>

      <div class="teach-card">
        <h4>h(k) = k mod N</h4>
        <p>{{ en() ? 'N should be prime to distribute keys evenly. If N is even, all odd keys map to odd indices (bad).' : 'N devrait être premier pour distribuer les clés uniformément. Si N est pair, toutes les clés impaires vont aux indices impairs.' }}</p>
      </div>

      <div class="teach-card">
        <h4>{{ en() ? 'Load Factor λ' : 'Facteur de charge λ' }}</h4>
        <p>λ = n / N ({{ en() ? 'elements / table size' : 'éléments / taille' }})</p>
        <div class="cx-line"><span class="cl">{{ en() ? 'Chaining target' : 'Cible chaînage' }}</span><span class="cv">λ ≤ 1</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Open addr. target' : 'Cible addr. ouvert' }}</span><span class="cv">λ ≤ 0.5</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Rehash when' : 'Rehacher quand' }}</span><span class="cv">λ &gt; threshold</span></div>
      </div>

      <div class="teach-card">
        <h4>{{ en() ? 'Open Addressing States' : 'États adressage ouvert' }}</h4>
        <ul>
          <li><strong>EMPTY</strong> — {{ en() ? 'never used. Search stops here.' : 'jamais utilisé. La recherche s\'arrête ici.' }}</li>
          <li><strong>ACTIVE</strong> — {{ en() ? 'key present.' : 'clé présente.' }}</li>
          <li><strong>DELETED</strong> — {{ en() ? 'was occupied, now removed. Search continues past it, but insert can reuse it.' : 'était occupé, maintenant retiré. La recherche continue, mais l\'insertion peut le réutiliser.' }}</li>
        </ul>
        <p style="margin-top:6px">{{ en() ? '⚠ You can\'t just set a slot to EMPTY on delete — that would break the probe chain for keys inserted after it.' : '⚠ On ne peut pas mettre un slot à VIDE lors de la suppression — ça briserait la chaîne de sondage pour les clés insérées après.' }}</p>
      </div>

      <div class="teach-card">
        <h4>{{ en() ? 'Rehashing' : 'Rehachage' }}</h4>
        <ul>
          <li>{{ en() ? 'Allocate new table: next prime ≥ 2 × old N' : 'Allouer nouvelle table : prochain premier ≥ 2 × ancien N' }}</li>
          <li>{{ en() ? 'Clear all lists / slots' : 'Vider toutes les listes / emplacements' }}</li>
          <li>{{ en() ? 'Re-insert every ACTIVE key (positions change!)' : 'Ré-insérer chaque clé ACTIVE (les positions changent !)' }}</li>
        </ul>
      </div>

      <div class="teach-card">
        <h4>{{ en() ? 'Complexity' : 'Complexité' }}</h4>
        <div class="cx-line"><span class="cl">{{ en() ? 'Average' : 'Moyen' }}</span><span class="cv">O(1)</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Worst case' : 'Pire cas' }}</span><span class="cv">O(n)</span></div>
        <p style="margin-top:4px;font-size:0.68rem">{{ en() ? 'O(1) is average with good hash + bounded λ. Worst case is all keys colliding → O(n).' : 'O(1) est la moyenne avec bon hash + λ borné. Pire cas : toutes les clés en collision → O(n).' }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hash-table-wrap { scrollbar-width: thin; scrollbar-color: var(--border) transparent; }
.hash-chain-node + .hash-chain-node::before {
  content: '→';
  color: var(--muted);
  font-size: 0.7rem;
  margin-right: 4px;
}
</style>
