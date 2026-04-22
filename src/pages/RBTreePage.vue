<script setup>
import { ref, inject, computed } from 'vue'
import BinaryTreeSVG from '../components/BinaryTreeSVG.vue'

const lang = inject('lang')
const en = () => lang.value === 'en'

const activeCase = ref(0) // 0 = overview, 1-3 = cases

// ── Demo trees for each insertion case ──
// Case 1: Uncle is red → recolour
const case1Before = {
  id: 'g', key: 'G', color: 'black',
  left: { id: 'p', key: 'P', color: 'red',
    left: { id: 'x', key: 'X', color: 'red', left: null, right: null },
    right: null },
  right: { id: 'u', key: 'U', color: 'red', left: null, right: null }
}
const case1After = {
  id: 'g', key: 'G', color: 'red',
  left: { id: 'p', key: 'P', color: 'black',
    left: { id: 'x', key: 'X', color: 'red', left: null, right: null },
    right: null },
  right: { id: 'u', key: 'U', color: 'black', left: null, right: null }
}

// Case 2: Uncle black, zigzag → rotate to make straight, then case 3
const case2Before = {
  id: 'g', key: 'G', color: 'black',
  left: { id: 'p', key: 'P', color: 'red',
    left: null,
    right: { id: 'x', key: 'X', color: 'red', left: null, right: null } },
  right: { id: 'u', key: 'U', color: 'black', left: null, right: null }
}
const case2After = {
  id: 'g', key: 'G', color: 'black',
  left: { id: 'x', key: 'X', color: 'red',
    left: { id: 'p', key: 'P', color: 'red', left: null, right: null },
    right: null },
  right: { id: 'u', key: 'U', color: 'black', left: null, right: null }
}

// Case 3: Uncle black, straight → rotate + recolour, done
const case3Before = {
  id: 'g', key: 'G', color: 'black',
  left: { id: 'p', key: 'P', color: 'red',
    left: { id: 'x', key: 'X', color: 'red', left: null, right: null },
    right: null },
  right: { id: 'u', key: 'U', color: 'black', left: null, right: null }
}
const case3After = {
  id: 'p', key: 'P', color: 'black',
  left: { id: 'x', key: 'X', color: 'red', left: null, right: null },
  right: { id: 'g', key: 'G', color: 'red',
    left: null,
    right: { id: 'u', key: 'U', color: 'black', left: null, right: null } }
}

const cases = [
  { before: case1Before, after: case1After },
  { before: case2Before, after: case2After },
  { before: case3Before, after: case3After },
]

const showAfter = ref(false)

const propsEN = [
  'Every node is either <span style="color:var(--red);font-weight:600">red</span> or <strong>black</strong>.',
  'The <strong>root</strong> is black.',
  'Every <strong>leaf (NIL)</strong> is black. (NIL nodes are implicit — they\'re not drawn but they\'re there.)',
  'If a node is <span style="color:var(--red)">red</span>, both its children are <strong>black</strong>. (No two consecutive red nodes on any path.)',
  'For each node, all simple paths from that node to descendant leaves have the <strong>same number of black nodes</strong> (black-height).',
]
const propsFR = [
  'Chaque nœud est soit <span style="color:var(--red);font-weight:600">rouge</span> soit <strong>noir</strong>.',
  'La <strong>racine</strong> est noire.',
  'Chaque <strong>feuille (NIL)</strong> est noire. (Les nœuds NIL sont implicites — non dessinés mais présents.)',
  'Si un nœud est <span style="color:var(--red)">rouge</span>, ses deux enfants sont <strong>noirs</strong>. (Pas deux rouges consécutifs sur un chemin.)',
  'Pour chaque nœud, tous les chemins simples vers les feuilles descendantes ont le <strong>même nombre de nœuds noirs</strong> (hauteur noire).',
]

function hlForRBTree(tree, newNodeId) {
  const hl = {}
  function walk(n) {
    if (!n) return
    if (n.color === 'red') hl[n.id] = 'red-node'
    else hl[n.id] = 'black-node'
    if (n.id === newNodeId) hl[n.id] = 'hl'
    walk(n.left); walk(n.right)
  }
  walk(tree)
  return hl
}
</script>

<template>
  <div class="rb-page">
    <div class="rb-grid">
      <!-- Left: Properties -->
      <div class="rb-col">
        <h2 class="section-heading">{{ en() ? 'Red-Black Tree Properties' : 'Propriétés de l\'arbre rouge-noir' }}</h2>
        <div class="prop-card" v-for="(prop, i) in (en() ? propsEN : propsFR)" :key="i">
          <span class="prop-num">{{ i + 1 }}</span>
          <p v-html="prop"></p>
        </div>

        <h2 class="section-heading" style="margin-top:16px">{{ en() ? 'Height Bound' : 'Borne de hauteur' }}</h2>
        <div class="def-card">
          <h4>h ≤ 2 · log₂(n + 1)</h4>
          <p v-if="en()">
            <strong>Sketch:</strong> Define <em>black-height</em> bh(x) = number of black nodes on any path from x to a leaf (not counting x).
            Property 5 guarantees bh is well-defined. A subtree rooted at x has ≥ <code>2^bh(x) − 1</code> internal nodes (by induction).
            Properties 3 & 4 ensure that on any root-to-leaf path, at least half the nodes are black, so <code>bh(root) ≥ h/2</code>.
            Combining: <code>n ≥ 2^(h/2) − 1</code> → <code>h ≤ 2·log₂(n+1)</code>.
          </p>
          <p v-else>
            <strong>Esquisse :</strong> Définir la <em>hauteur noire</em> bh(x) = nombre de nœuds noirs sur tout chemin de x à une feuille (sans compter x).
            La propriété 5 garantit que bh est bien défini. Un sous-arbre enraciné en x a ≥ <code>2^bh(x) − 1</code> nœuds internes (par induction).
            Les propriétés 3 & 4 assurent qu'au moins la moitié des nœuds sur tout chemin racine-feuille sont noirs, donc <code>bh(racine) ≥ h/2</code>.
            En combinant : <code>n ≥ 2^(h/2) − 1</code> → <code>h ≤ 2·log₂(n+1)</code>.
          </p>
        </div>

        <div class="def-card" style="border-left: 3px solid var(--orange);">
          <h4>{{ en() ? 'Exam Scope (IFT-2008 H26)' : 'Portée examen (IFT-2008 H26)' }}</h4>
          <ul>
            <li>{{ en() ? '✓ Know the 5 properties cold' : '✓ Connaître les 5 propriétés par cœur' }}</li>
            <li>{{ en() ? '✓ Height bound argument sketch' : '✓ Esquisse de l\'argument de borne de hauteur' }}</li>
            <li>{{ en() ? '✓ Understand the 3 insertion cases conceptually' : '✓ Comprendre les 3 cas d\'insertion conceptuellement' }}</li>
            <li>{{ en() ? '✗ AVL trees — not on this exam' : '✗ Arbres AVL — pas à l\'examen' }}</li>
            <li>{{ en() ? '✗ RB deletion — cut from the class' : '✗ Suppression RN — coupé du cours' }}</li>
            <li>{{ en() ? '✗ Colouring from scratch' : '✗ Coloriage depuis zéro' }}</li>
            <li>{{ en() ? '✗ Rebalancing algorithm details' : '✗ Détails de l\'algorithme de rééquilibrage' }}</li>
          </ul>
        </div>
      </div>

      <!-- Right: Insertion cases -->
      <div class="rb-col">
        <h2 class="section-heading">{{ en() ? 'Insertion Fix-Up Cases' : 'Cas de correction après insertion' }}</h2>
        <p class="rb-intro">{{ en() ? 'Insert as in a normal BST, color the new node RED. Then fix violations of properties 3 & 4 (red-red) by walking up.' : 'Insérer comme dans un ABR normal, colorer le nouveau nœud ROUGE. Puis corriger les violations des propriétés 3 & 4 (rouge-rouge) en remontant.' }}</p>

        <div class="case-tabs">
          <button v-for="i in 3" :key="i" class="case-tab" :class="{ active: activeCase === i }" @click="activeCase = i; showAfter = false">
            {{ en() ? `Case ${i}` : `Cas ${i}` }}
          </button>
        </div>

        <template v-if="activeCase === 1">
          <div class="case-card">
            <h4>{{ en() ? 'Case 1: Uncle is RED' : 'Cas 1 : L\'oncle est ROUGE' }}</h4>
            <p>{{ en() ? 'Both parent and uncle are red. Recolour: parent → black, uncle → black, grandparent → red. Then recurse at grandparent (it might now violate with its parent).' : 'Le parent et l\'oncle sont rouges. Recolorer : parent → noir, oncle → noir, grand-parent → rouge. Puis récurser au grand-parent (il pourrait maintenant violer avec son parent).' }}</p>
            <p class="case-note">{{ en() ? 'This is the only case that can iterate upward.' : 'C\'est le seul cas qui peut itérer vers le haut.' }}</p>
          </div>
          <div class="tree-pair">
            <div class="tree-half">
              <div class="tree-label">{{ en() ? 'Before' : 'Avant' }}</div>
              <BinaryTreeSVG :root="case1Before" :highlights="hlForRBTree(case1Before, 'x')" :width="280" />
            </div>
            <div class="arrow-between">→</div>
            <div class="tree-half">
              <div class="tree-label">{{ en() ? 'After recolour' : 'Après recoloriage' }}</div>
              <BinaryTreeSVG :root="case1After" :highlights="hlForRBTree(case1After, 'x')" :width="280" />
            </div>
          </div>
        </template>

        <template v-if="activeCase === 2">
          <div class="case-card">
            <h4>{{ en() ? 'Case 2: Uncle is BLACK, zigzag (triangle)' : 'Cas 2 : Oncle NOIR, zigzag (triangle)' }}</h4>
            <p>{{ en() ? 'X is a right child of P, and P is a left child of G (or mirror). Rotate X and P to make it straight → falls into Case 3.' : 'X est enfant droit de P, et P est enfant gauche de G (ou miroir). Rotation de X et P pour redresser → tombe dans le Cas 3.' }}</p>
            <p class="case-note">{{ en() ? 'This is a setup step — it converts zigzag to straight so Case 3 can finish it.' : 'C\'est une étape préparatoire — elle convertit le zigzag en ligne droite pour que le Cas 3 finisse.' }}</p>
          </div>
          <div class="tree-pair">
            <div class="tree-half">
              <div class="tree-label">{{ en() ? 'Before (zigzag)' : 'Avant (zigzag)' }}</div>
              <BinaryTreeSVG :root="case2Before" :highlights="hlForRBTree(case2Before, 'x')" :width="280" />
            </div>
            <div class="arrow-between">→</div>
            <div class="tree-half">
              <div class="tree-label">{{ en() ? 'After rotate (now straight)' : 'Après rotation (maintenant droit)' }}</div>
              <BinaryTreeSVG :root="case2After" :highlights="hlForRBTree(case2After, 'p')" :width="280" />
            </div>
          </div>
        </template>

        <template v-if="activeCase === 3">
          <div class="case-card">
            <h4>{{ en() ? 'Case 3: Uncle is BLACK, straight line' : 'Cas 3 : Oncle NOIR, ligne droite' }}</h4>
            <p>{{ en() ? 'X and P are both left children (or both right — mirror). Rotate at G, swap colors of P and G. Done — no further fixes needed.' : 'X et P sont tous deux enfants gauches (ou tous deux droits — miroir). Rotation en G, échanger les couleurs de P et G. Terminé — plus de correction nécessaire.' }}</p>
            <p class="case-note" style="color:var(--green)">{{ en() ? 'This case terminates. After one rotation + recolour, all properties are restored.' : 'Ce cas se termine. Après une rotation + recoloriage, toutes les propriétés sont restaurées.' }}</p>
          </div>
          <div class="tree-pair">
            <div class="tree-half">
              <div class="tree-label">{{ en() ? 'Before' : 'Avant' }}</div>
              <BinaryTreeSVG :root="case3Before" :highlights="hlForRBTree(case3Before, 'x')" :width="280" />
            </div>
            <div class="arrow-between">→</div>
            <div class="tree-half">
              <div class="tree-label">{{ en() ? 'After rotate + recolour' : 'Après rotation + recoloriage' }}</div>
              <BinaryTreeSVG :root="case3After" :highlights="hlForRBTree(case3After, 'x')" :width="280" />
            </div>
          </div>
        </template>

        <template v-if="activeCase === 0">
          <div class="case-card">
            <p>{{ en() ? 'Select a case above to see the before/after diagrams. The three cases cover all possible red-red violations after inserting a red node.' : 'Sélectionnez un cas ci-dessus pour voir les diagrammes avant/après. Les trois cas couvrent toutes les violations rouge-rouge possibles après insertion d\'un nœud rouge.' }}</p>
          </div>
          <div class="case-summary">
            <div class="cs-row">
              <span class="cs-case">{{ en() ? 'Case 1' : 'Cas 1' }}</span>
              <span class="cs-cond">{{ en() ? 'Uncle RED' : 'Oncle ROUGE' }}</span>
              <span class="cs-action">{{ en() ? 'Recolour, recurse at grandparent' : 'Recolorer, récurser au grand-parent' }}</span>
              <span class="cs-term" style="color:var(--yellow)">{{ en() ? 'may iterate' : 'peut itérer' }}</span>
            </div>
            <div class="cs-row">
              <span class="cs-case">{{ en() ? 'Case 2' : 'Cas 2' }}</span>
              <span class="cs-cond">{{ en() ? 'Uncle BLACK, zigzag' : 'Oncle NOIR, zigzag' }}</span>
              <span class="cs-action">{{ en() ? 'Rotate to straight → Case 3' : 'Rotation → droit → Cas 3' }}</span>
              <span class="cs-term" style="color:var(--blue)">{{ en() ? 'falls through' : 'enchaîne' }}</span>
            </div>
            <div class="cs-row">
              <span class="cs-case">{{ en() ? 'Case 3' : 'Cas 3' }}</span>
              <span class="cs-cond">{{ en() ? 'Uncle BLACK, straight' : 'Oncle NOIR, droit' }}</span>
              <span class="cs-action">{{ en() ? 'Rotate + recolour' : 'Rotation + recoloriage' }}</span>
              <span class="cs-term" style="color:var(--green)">{{ en() ? 'DONE' : 'TERMINÉ' }}</span>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>



<style scoped>
.rb-page {
  padding: 24px;
  overflow-y: auto;
  height: calc(100vh - 48px);
}
.rb-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  max-width: 1100px;
  margin: 0 auto;
}
@media (max-width: 800px) { .rb-grid { grid-template-columns: 1fr; } }
.rb-col { display: flex; flex-direction: column; gap: 8px; }
.section-heading {
  font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--text); margin-bottom: 4px;
}
.prop-card {
  display: flex; align-items: flex-start; gap: 10px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px;
}
.prop-num {
  display: flex; align-items: center; justify-content: center;
  min-width: 24px; height: 24px; border-radius: 50%;
  background: var(--accent-dim); color: var(--accent);
  font-size: 0.75rem; font-weight: 600;
}
.prop-card p { font-size: 0.75rem; color: var(--text-secondary); line-height: 1.55; }
.def-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px;
}
.def-card h4 { font-family: var(--font-display); font-size: 0.85rem; font-weight: 600; color: var(--accent); margin-bottom: 4px; }
.def-card p { font-size: 0.75rem; color: var(--text-secondary); line-height: 1.6; }
.def-card code { background: var(--card); padding: 1px 5px; border-radius: 3px; font-size: 0.7rem; color: var(--accent); }
.def-card ul { padding-left: 16px; }
.def-card li { font-size: 0.72rem; color: var(--text-secondary); line-height: 1.55; margin: 2px 0; }
.rb-intro { font-size: 0.78rem; color: var(--text-secondary); line-height: 1.6; margin-bottom: 6px; }

.case-tabs { display: flex; gap: 4px; margin-bottom: 8px; }
.case-tab {
  padding: 6px 16px; background: var(--card); border: 1px solid var(--border);
  color: var(--muted); border-radius: 6px; cursor: pointer;
  font-family: var(--font-mono); font-size: 0.78rem; transition: all 0.15s;
}
.case-tab:hover { color: var(--text); border-color: var(--border-hover); }
.case-tab.active { background: var(--accent-dim); border-color: var(--accent); color: var(--accent); }
.case-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 12px 14px;
}
.case-card h4 { font-family: var(--font-display); font-size: 0.85rem; font-weight: 600; color: var(--text); margin-bottom: 5px; }
.case-card p { font-size: 0.75rem; color: var(--text-secondary); line-height: 1.6; }
.case-note { margin-top: 4px; font-style: italic; color: var(--yellow); font-size: 0.72rem; }

.tree-pair {
  display: flex; align-items: center; gap: 8px; margin-top: 8px;
}
.tree-half { flex: 1; }
.tree-label { font-size: 0.65rem; color: var(--muted); text-align: center; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.06em; }
.arrow-between { font-size: 1.2rem; color: var(--accent); flex-shrink: 0; }

.case-summary { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.cs-row {
  display: grid; grid-template-columns: 50px 1fr 1fr 80px; gap: 8px; align-items: center;
  background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 8px 12px;
  font-size: 0.72rem;
}
.cs-case { color: var(--accent); font-weight: 600; }
.cs-cond { color: var(--text-secondary); }
.cs-action { color: var(--text); }
.cs-term { font-weight: 500; font-size: 0.68rem; text-align: right; }
</style>
