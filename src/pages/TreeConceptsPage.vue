<script setup>
import { ref, inject, computed } from 'vue'

const lang = inject('lang')
const en = () => lang.value === 'en'

// ── Reconstruction demo ──
const preorderInput = ref('50, 30, 20, 40, 70, 60, 80')
const inorderInput = ref('20, 30, 40, 50, 60, 70, 80')
const reconSteps = ref([])
const reconIdx = ref(0)

function parseList(s) { return s.split(/[,\s]+/).map(Number).filter(x => !isNaN(x)) }

function reconstruct() {
  const pre = parseList(preorderInput.value)
  const ino = parseList(inorderInput.value)
  if (pre.length === 0 || pre.length !== ino.length) return
  const steps = []
  let stepId = 0

  function build(preStart, preEnd, inoStart, inoEnd, depth) {
    if (preStart > preEnd) return null
    const rootVal = pre[preStart]
    const inoRoot = ino.indexOf(rootVal, inoStart)
    const leftSize = inoRoot - inoStart

    steps.push({
      id: stepId++,
      rootVal,
      depth,
      leftKeys: ino.slice(inoStart, inoRoot),
      rightKeys: ino.slice(inoRoot + 1, inoEnd + 1),
      action: en()
        ? `<strong>Root = ${rootVal}</strong> (first in pre-order sub-array [${pre.slice(preStart, preEnd+1).join(', ')}]).`
        : `<strong>Racine = ${rootVal}</strong> (premier dans le sous-tableau pré-ordre [${pre.slice(preStart, preEnd+1).join(', ')}]).`,
      reasoning: en()
        ? `In-order: left of ${rootVal} → [${ino.slice(inoStart, inoRoot).join(', ') || '∅'}] (${leftSize} nodes). Right → [${ino.slice(inoRoot+1, inoEnd+1).join(', ') || '∅'}] (${inoEnd - inoRoot} nodes). Recurse on both halves.`
        : `In-ordre : à gauche de ${rootVal} → [${ino.slice(inoStart, inoRoot).join(', ') || '∅'}] (${leftSize} nœuds). Droite → [${ino.slice(inoRoot+1, inoEnd+1).join(', ') || '∅'}] (${inoEnd - inoRoot} nœuds). Récurser sur les deux moitiés.`
    })

    const leftChild = build(preStart + 1, preStart + leftSize, inoStart, inoRoot - 1, depth + 1)
    const rightChild = build(preStart + leftSize + 1, preEnd, inoRoot + 1, inoEnd, depth + 1)
    return { key: rootVal, left: leftChild, right: rightChild }
  }

  build(0, pre.length - 1, 0, ino.length - 1, 0)
  reconSteps.value = steps
  reconIdx.value = 0
}

function reconNext() { if (reconIdx.value < reconSteps.value.length - 1) reconIdx.value++ }
function reconPrev() { if (reconIdx.value > 0) reconIdx.value-- }

const curReconStep = computed(() => reconSteps.value[reconIdx.value] || null)
</script>

<template>
  <div class="concepts-page">
    <div class="concepts-grid">
      <!-- Left: terminology -->
      <div class="concepts-col">
        <h2 class="section-heading">{{ en() ? 'Tree Terminology' : 'Terminologie des arbres' }}</h2>

        <div class="def-card">
          <h4>{{ en() ? 'Height of a node' : 'Hauteur d\'un nœud' }}</h4>
          <p>{{ en() ? 'Length of the longest downward path to a leaf. A leaf has height 0. An empty tree has height −1 (by convention).' : 'Longueur du plus long chemin descendant vers une feuille. Une feuille a hauteur 0. Un arbre vide a hauteur −1 (par convention).' }}</p>
        </div>
        <div class="def-card">
          <h4>{{ en() ? 'Depth (level) of a node' : 'Profondeur (niveau) d\'un nœud' }}</h4>
          <p>{{ en() ? 'Length of the path from the root to that node. The root has depth 0.' : 'Longueur du chemin de la racine au nœud. La racine a profondeur 0.' }}</p>
        </div>
        <div class="def-card">
          <h4>{{ en() ? 'Height of a tree' : 'Hauteur d\'un arbre' }}</h4>
          <p>{{ en() ? 'Height of the root. Equivalently: maximum depth of any node.' : 'Hauteur de la racine. Équivalemment : profondeur maximale de tout nœud.' }}</p>
        </div>
        <div class="def-card">
          <h4>{{ en() ? 'Degree of a node' : 'Degré d\'un nœud' }}</h4>
          <p>{{ en() ? 'Number of children (0, 1, or 2 for binary trees).' : 'Nombre d\'enfants (0, 1, ou 2 pour les arbres binaires).' }}</p>
        </div>

        <h3 class="sub-heading">{{ en() ? 'Tree Shapes' : 'Formes d\'arbre' }}</h3>
        <div class="def-card shape-card">
          <h4>{{ en() ? 'Full binary tree' : 'Arbre binaire plein' }}</h4>
          <p>{{ en() ? 'Every node has 0 or 2 children (never 1).' : 'Chaque nœud a 0 ou 2 enfants (jamais 1).' }}</p>
        </div>
        <div class="def-card shape-card">
          <h4>{{ en() ? 'Complete binary tree' : 'Arbre binaire complet' }}</h4>
          <p>{{ en() ? 'All levels are full except possibly the last, which is filled left to right. This is the heap shape.' : 'Tous les niveaux sont remplis sauf peut-être le dernier, rempli de gauche à droite. C\'est la forme du tas.' }}</p>
        </div>
        <div class="def-card shape-card">
          <h4>{{ en() ? 'Perfect binary tree' : 'Arbre binaire parfait' }}</h4>
          <p>{{ en() ? 'All internal nodes have 2 children AND all leaves are at the same depth. Has exactly 2^(h+1) − 1 nodes.' : 'Tous les nœuds internes ont 2 enfants ET toutes les feuilles sont à la même profondeur. A exactement 2^(h+1) − 1 nœuds.' }}</p>
        </div>
        <div class="def-card shape-card">
          <h4>{{ en() ? 'Degenerate (skewed) tree' : 'Arbre dégénéré' }}</h4>
          <p>{{ en() ? 'Every node has at most 1 child — essentially a linked list. Height = n − 1. This is the BST worst case (sorted input).' : 'Chaque nœud a au plus 1 enfant — essentiellement une liste chaînée. Hauteur = n − 1. C\'est le pire cas ABR (entrée triée).' }}</p>
        </div>
      </div>

      <!-- Right: recursion + reconstruction -->
      <div class="concepts-col">
        <h2 class="section-heading">{{ en() ? 'Recursive Property Template' : 'Template de propriété récursive' }}</h2>

        <div class="code-card">
          <pre><code>int property(Node* root) {
    if (root == nullptr)
        return <span class="code-hl">base_case</span>;      // ← empty tree
    return <span class="code-hl">combine</span>(
        root->key,
        property(root->left),
        property(root->right)
    );
}</code></pre>
        </div>

        <div class="def-card">
          <h4>{{ en() ? 'Cardinality (count)' : 'Cardinalité (compter)' }}</h4>
          <p><code>base = 0</code>, <code>combine = 1 + left + right</code></p>
        </div>
        <div class="def-card">
          <h4>{{ en() ? 'Height' : 'Hauteur' }}</h4>
          <p><code>base = -1</code> {{ en() ? 'or' : 'ou' }} <code>0</code>, <code>combine = 1 + max(left, right)</code></p>
        </div>
        <div class="def-card">
          <h4>{{ en() ? 'Sum of keys' : 'Somme des clés' }}</h4>
          <p><code>base = 0</code>, <code>combine = key + left + right</code></p>
        </div>
        <div class="def-card">
          <h4>{{ en() ? 'Min / Max key' : 'Clé min / max' }}</h4>
          <p><code>base = +∞ / -∞</code>, <code>combine = min(key, left, right)</code></p>
        </div>
        <div class="def-card">
          <h4>similaire(a, b)</h4>
          <p>{{ en() ? 'Two trees have the same shape?' : 'Deux arbres ont la même forme ?' }}<br>
          <code>base: both null → true, one null → false</code><br>
          <code>combine: similaire(a->left, b->left) && similaire(a->right, b->right)</code></p>
        </div>

        <h2 class="section-heading" style="margin-top:20px">{{ en() ? 'Reconstruct from Traversals' : 'Reconstruire depuis les parcours' }}</h2>
        <div class="def-card">
          <p>{{ en()
            ? 'Given pre-order + in-order, reconstruct the unique tree. Algorithm: pre-order[0] is the root. Find it in in-order — everything left of it is the left subtree, everything right is the right subtree. Recurse.'
            : 'Étant donné pré-ordre + in-ordre, reconstruire l\'arbre unique. Algorithme : pré-ordre[0] est la racine. La trouver dans in-ordre — tout à gauche est le sous-arbre gauche, tout à droite est le sous-arbre droit. Récurser.'
          }}</p>
        </div>

        <div class="recon-input">
          <div class="sb-input-label">{{ en() ? 'Pre-order' : 'Pré-ordre' }}</div>
          <input class="sb-text-input" v-model="preorderInput">
          <div class="sb-input-label" style="margin-top:4px">{{ en() ? 'In-order' : 'In-ordre' }}</div>
          <input class="sb-text-input" v-model="inorderInput">
          <button class="sb-btn-primary" style="margin-top:6px" @click="reconstruct">{{ en() ? 'Reconstruct' : 'Reconstruire' }}</button>
        </div>

        <template v-if="reconSteps.length > 0 && curReconStep">
          <div class="explain-box" style="margin-top:10px">
            <span class="step-badge">{{ reconIdx + 1 }} / {{ reconSteps.length }}</span>
            <span class="action" v-html="curReconStep.action"></span>
            <span class="reasoning" v-html="curReconStep.reasoning"></span>
          </div>
          <div class="controls-bar" style="margin-top:8px">
            <button class="ctrl-btn" :disabled="reconIdx === 0" @click="reconPrev">← Prev</button>
            <button class="ctrl-btn primary" :disabled="reconIdx >= reconSteps.length - 1" @click="reconNext">Next →</button>
            <span class="step-counter">{{ reconIdx + 1 }} / {{ reconSteps.length }}</span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.concepts-page {
  padding: 24px;
  overflow-y: auto;
  height: calc(100vh - 48px);
}
.concepts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  max-width: 1100px;
  margin: 0 auto;
}
@media (max-width: 800px) {
  .concepts-grid { grid-template-columns: 1fr; }
}
.concepts-col { display: flex; flex-direction: column; gap: 8px; }
.section-heading {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 4px;
}
.sub-heading {
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin-top: 10px;
}
.def-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 14px;
}
.def-card h4 {
  font-family: var(--font-display);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--accent);
  margin-bottom: 4px;
}
.def-card p {
  font-size: 0.75rem;
  color: var(--text-secondary);
  line-height: 1.6;
}
.def-card code {
  background: var(--card);
  padding: 1px 5px;
  border-radius: 3px;
  font-size: 0.72rem;
  color: var(--accent);
}
.shape-card { border-left: 3px solid var(--border); }
.code-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px 16px;
  overflow-x: auto;
}
.code-card pre {
  font-size: 0.78rem;
  line-height: 1.6;
  color: var(--text-secondary);
}
.code-card .code-hl { color: var(--accent); font-weight: 500; }
.recon-input {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>
