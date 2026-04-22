<script setup>
import { ref, inject, watch, onMounted, onUnmounted } from 'vue'
import { useStepper } from '../composables/useStepper.js'
import StepControls from '../components/StepControls.vue'
import ExplainBox from '../components/ExplainBox.vue'
import BinaryTreeSVG from '../components/BinaryTreeSVG.vue'

const lang = inject('lang')
const en = () => lang.value === 'en'
const stepper = useStepper()

const mode = ref('insert')
const inputVal = ref('50, 30, 70, 20, 40, 60, 80')
const searchVal = ref('')
const traversalType = ref('inorder')

// ── BST Node & helpers ──
let nextId = 0
function N(key, left = null, right = null) {
  return { id: nextId++, key, left, right }
}
function clone(n) {
  if (!n) return null
  return { id: n.id, key: n.key, left: clone(n.left), right: clone(n.right) }
}
function insertBST(root, key) {
  if (!root) return N(key)
  if (key < root.key) root.left = insertBST(root.left, key)
  else if (key > root.key) root.right = insertBST(root.right, key)
  return root
}
function findMin(n) { while (n.left) n = n.left; return n }
function findMax(n) { while (n.right) n = n.right; return n }
function findNode(root, key) {
  if (!root) return null
  if (key === root.key) return root
  return key < root.key ? findNode(root.left, key) : findNode(root.right, key)
}

function buildTreeFromValues(vals) {
  nextId = 0
  let root = null
  for (const v of vals) root = insertBST(root, v)
  return root
}

function getValues() {
  return inputVal.value.split(/[,\s]+/).map(Number).filter(x => !isNaN(x) && x >= 0 && x < 1000)
}

// ── Step generators ──
function genInsertSteps() {
  nextId = 0
  const vals = getValues()
  if (vals.length === 0) return []
  const steps = []
  let root = null

  steps.push({ tree: null, hl: {}, explain: {
    action: en() ? `Inserting ${vals.length} keys into an empty BST: [${vals.join(', ')}].` : `Insérer ${vals.length} clés dans un ABR vide : [${vals.join(', ')}].`,
    reasoning: en() ? `BST rule: for every node, all keys in the left subtree are <span class="formula">&lt;</span> the node, all keys in the right subtree are <span class="formula">&gt;</span> the node. We insert by comparing from the root down.` : `Règle ABR : pour chaque nœud, toutes les clés du sous-arbre gauche sont <span class="formula">&lt;</span> que le nœud, toutes celles de droite sont <span class="formula">&gt;</span>. On insère en comparant depuis la racine.`
  }})

  for (const val of vals) {
    // Trace the insertion path
    const path = []
    let cur = root
    while (cur) {
      path.push(cur.id)
      if (val < cur.key) {
        steps.push({ tree: clone(root), hl: Object.fromEntries([...path.slice(0,-1).map(id=>[id,'so']), [cur.id, 'cmp']]), explain: {
          action: en() ? `Insert <strong>${val}</strong>: compare with ${cur.key}.` : `Insérer <strong>${val}</strong> : comparer avec ${cur.key}.`,
          reasoning: `<span class="compare">${val} < ${cur.key}</span> → ${en() ? 'go left.' : 'aller à gauche.'}`
        }})
        cur = cur.left
      } else if (val > cur.key) {
        steps.push({ tree: clone(root), hl: Object.fromEntries([...path.slice(0,-1).map(id=>[id,'so']), [cur.id, 'cmp']]), explain: {
          action: en() ? `Insert <strong>${val}</strong>: compare with ${cur.key}.` : `Insérer <strong>${val}</strong> : comparer avec ${cur.key}.`,
          reasoning: `<span class="compare">${val} > ${cur.key}</span> → ${en() ? 'go right.' : 'aller à droite.'}`
        }})
        cur = cur.right
      } else {
        steps.push({ tree: clone(root), hl: { [cur.id]: 'rm' }, explain: {
          action: en() ? `${val} already in tree — duplicate, skip.` : `${val} déjà dans l'arbre — doublon, ignoré.`,
          reasoning: ''
        }})
        break
      }
    }
    if (!findNode(root, val)) {
      root = insertBST(root, val)
      const placed = findNode(root, val)
      steps.push({ tree: clone(root), hl: { [placed.id]: 'found' }, explain: {
        action: en() ? `<strong>${val}</strong> placed as a new ${path.length === 0 ? 'root' : 'leaf'}.` : `<strong>${val}</strong> placé comme ${path.length === 0 ? 'racine' : 'feuille'}.`,
        reasoning: en()
          ? `Reached a null child → insert here. Depth = ${path.length}. ${path.length === 0 ? 'First node becomes the root.' : ''}`
          : `Enfant null atteint → insérer ici. Profondeur = ${path.length}. ${path.length === 0 ? 'Le premier nœud devient la racine.' : ''}`
      }})
    }
  }

  const finalRoot = root
  const inorderResult = []
  function inorderCollect(n) { if (!n) return; inorderCollect(n.left); inorderResult.push(n.key); inorderCollect(n.right) }
  inorderCollect(finalRoot)

  steps.push({ tree: clone(root), hl: {}, explain: {
    action: en() ? `✓ All keys inserted. In-order traversal: [${inorderResult.join(', ')}] (sorted!).` : `✓ Toutes les clés insérées. Parcours in-ordre : [${inorderResult.join(', ')}] (trié !).`,
    reasoning: en()
      ? `In a BST, in-order traversal always produces keys in <span class="verdict">sorted ascending order</span>. Insert cost: <span class="formula">O(h)</span> per key, where h is the tree height. Worst case (sorted input): h = n−1 → <span class="warn">O(n)</span> per insert.`
      : `Dans un ABR, le parcours in-ordre produit toujours les clés en <span class="verdict">ordre croissant</span>. Coût d'insertion : <span class="formula">O(h)</span> par clé, où h est la hauteur. Pire cas (entrée triée) : h = n−1 → <span class="warn">O(n)</span> par insertion.`
  }})

  return steps
}

function genTraversalSteps() {
  nextId = 0
  const vals = getValues()
  const root = buildTreeFromValues(vals)
  if (!root) return []
  const steps = []
  const output = []
  const type = traversalType.value
  const typeName = { inorder: en() ? 'In-order' : 'In-ordre', preorder: en() ? 'Pre-order' : 'Pré-ordre', postorder: en() ? 'Post-order' : 'Post-ordre' }[type]
  const pattern = { inorder: 'Left → Root → Right', preorder: 'Root → Left → Right', postorder: 'Left → Right → Root' }[type]

  steps.push({ tree: clone(root), hl: {}, explain: {
    action: `${typeName} traversal of the BST.`,
    reasoning: en()
      ? `Pattern: <span class="formula">${pattern}</span>. We visit every node exactly once using recursion.`
      : `Patron : <span class="formula">${pattern}</span>. On visite chaque nœud exactement une fois par récursion.`
  }})

  function traverse(node, treeRoot) {
    if (!node) return
    if (type === 'preorder') {
      output.push(node.key)
      steps.push({ tree: clone(treeRoot), hl: { [node.id]: 'found' }, explain: {
        action: en() ? `Visit ${node.key}. Output so far: [${output.join(', ')}]` : `Visiter ${node.key}. Sortie : [${output.join(', ')}]`,
        reasoning: en() ? `Pre-order: process root <em>before</em> children.` : `Pré-ordre : traiter la racine <em>avant</em> les enfants.`
      }})
    }
    if (node.left) {
      steps.push({ tree: clone(treeRoot), hl: { [node.id]: 'hl', [node.left.id]: 'cmp' }, explain: {
        action: en() ? `From ${node.key}, recurse into left child ${node.left.key}.` : `Depuis ${node.key}, récursion dans l'enfant gauche ${node.left.key}.`,
        reasoning: ''
      }})
    }
    traverse(node.left, treeRoot)
    if (type === 'inorder') {
      output.push(node.key)
      steps.push({ tree: clone(treeRoot), hl: { [node.id]: 'found' }, explain: {
        action: en() ? `Visit ${node.key}. Output: [${output.join(', ')}]` : `Visiter ${node.key}. Sortie : [${output.join(', ')}]`,
        reasoning: en() ? `In-order: process root <em>between</em> left and right subtrees.` : `In-ordre : traiter la racine <em>entre</em> les sous-arbres gauche et droit.`
      }})
    }
    if (node.right) {
      steps.push({ tree: clone(treeRoot), hl: { [node.id]: 'hl', [node.right.id]: 'cmp' }, explain: {
        action: en() ? `From ${node.key}, recurse into right child ${node.right.key}.` : `Depuis ${node.key}, récursion dans l'enfant droit ${node.right.key}.`,
        reasoning: ''
      }})
    }
    traverse(node.right, treeRoot)
    if (type === 'postorder') {
      output.push(node.key)
      steps.push({ tree: clone(treeRoot), hl: { [node.id]: 'found' }, explain: {
        action: en() ? `Visit ${node.key}. Output: [${output.join(', ')}]` : `Visiter ${node.key}. Sortie : [${output.join(', ')}]`,
        reasoning: en() ? `Post-order: process root <em>after</em> both children.` : `Post-ordre : traiter la racine <em>après</em> les deux enfants.`
      }})
    }
  }
  traverse(root, root)

  steps.push({ tree: clone(root), hl: {}, explain: {
    action: en() ? `✓ ${typeName} complete: [${output.join(', ')}].` : `✓ ${typeName} terminé : [${output.join(', ')}].`,
    reasoning: en()
      ? `${type === 'inorder' ? '<span class="verdict">In-order on a BST always gives sorted output.</span> ' : ''}Cost: <span class="formula">O(n)</span> — each node visited once.`
      : `${type === 'inorder' ? '<span class="verdict">In-ordre sur un ABR donne toujours un résultat trié.</span> ' : ''}Coût : <span class="formula">O(n)</span> — chaque nœud visité une fois.`
  }})

  return steps
}

function genSuccessorSteps() {
  nextId = 0
  const vals = getValues()
  const root = buildTreeFromValues(vals)
  const target = parseInt(searchVal.value)
  if (!root || isNaN(target)) return [{ tree: clone(root), hl: {}, explain: {
    action: en() ? 'Enter a key in the search field to find its in-order successor.' : 'Entrez une clé pour trouver son successeur in-ordre.',
    reasoning: ''
  }}]

  const steps = []
  const node = findNode(root, target)
  if (!node) {
    steps.push({ tree: clone(root), hl: {}, explain: {
      action: en() ? `Key ${target} not found in the tree.` : `Clé ${target} non trouvée dans l'arbre.`,
      reasoning: en() ? 'The key must exist in the BST to find its successor.' : 'La clé doit exister dans l\'ABR pour trouver son successeur.'
    }})
    return steps
  }

  steps.push({ tree: clone(root), hl: { [node.id]: 'hl' }, explain: {
    action: en() ? `Find the in-order successor of <strong>${target}</strong>.` : `Trouver le successeur in-ordre de <strong>${target}</strong>.`,
    reasoning: en()
      ? `The successor is the smallest key <span class="formula">greater than</span> ${target}. Two cases: <br>1) If right subtree exists → go to the <span class="formula">minimum of the right subtree</span>.<br>2) If no right subtree → walk up to the first ancestor where we came from a <span class="formula">left child</span>.`
      : `Le successeur est la plus petite clé <span class="formula">supérieure à</span> ${target}. Deux cas : <br>1) Si sous-arbre droit existe → aller au <span class="formula">minimum du sous-arbre droit</span>.<br>2) Si pas de sous-arbre droit → remonter au premier ancêtre d'où on venait par la <span class="formula">gauche</span>.`
  }})

  if (node.right) {
    steps.push({ tree: clone(root), hl: { [node.id]: 'hl', [node.right.id]: 'cmp' }, explain: {
      action: en() ? `${target} has a right subtree → find its minimum.` : `${target} a un sous-arbre droit → trouver son minimum.`,
      reasoning: en() ? `<span class="formula">Case 1:</span> right child exists. The successor is subtree_minimum(right).` : `<span class="formula">Cas 1 :</span> l'enfant droit existe. Le successeur est subtree_minimum(droite).`
    }})
    let cur = node.right
    while (cur.left) {
      steps.push({ tree: clone(root), hl: { [node.id]: 'hl', [cur.id]: 'cmp' }, explain: {
        action: en() ? `${cur.key} has a left child → go left.` : `${cur.key} a un enfant gauche → aller à gauche.`,
        reasoning: en() ? `Keep going left to find the minimum of this subtree.` : `Continuer à gauche pour trouver le minimum de ce sous-arbre.`
      }})
      cur = cur.left
    }
    steps.push({ tree: clone(root), hl: { [node.id]: 'hl', [cur.id]: 'found' }, explain: {
      action: en() ? `<span class="verdict">Successor of ${target} is ${cur.key}.</span>` : `<span class="verdict">Le successeur de ${target} est ${cur.key}.</span>`,
      reasoning: en() ? `${cur.key} is the minimum of the right subtree (no left child). It's the smallest key > ${target}.` : `${cur.key} est le minimum du sous-arbre droit (pas d'enfant gauche). C'est la plus petite clé > ${target}.`
    }})
  } else {
    // Walk up — simulate by finding successor via in-order
    const inorderList = []
    function collect(n) { if (!n) return; collect(n.left); inorderList.push(n.key); collect(n.right) }
    collect(root)
    const idx = inorderList.indexOf(target)
    if (idx < inorderList.length - 1) {
      const succKey = inorderList[idx + 1]
      const succNode = findNode(root, succKey)
      steps.push({ tree: clone(root), hl: { [node.id]: 'hl' }, explain: {
        action: en() ? `${target} has no right subtree → walk up (Case 2).` : `${target} n'a pas de sous-arbre droit → remonter (Cas 2).`,
        reasoning: en() ? `<span class="formula">Case 2:</span> no right child. Walk up the tree until we find an ancestor where ${target} is in its <em>left</em> subtree.` : `<span class="formula">Cas 2 :</span> pas d'enfant droit. Remonter l'arbre jusqu'à trouver un ancêtre dont ${target} est dans le sous-arbre <em>gauche</em>.`
      }})
      steps.push({ tree: clone(root), hl: { [node.id]: 'hl', [succNode.id]: 'found' }, explain: {
        action: en() ? `<span class="verdict">Successor of ${target} is ${succKey}.</span>` : `<span class="verdict">Le successeur de ${target} est ${succKey}.</span>`,
        reasoning: en() ? `${succKey} is the first ancestor for which ${target} is in the left subtree.` : `${succKey} est le premier ancêtre dont ${target} est dans le sous-arbre gauche.`
      }})
    } else {
      steps.push({ tree: clone(root), hl: { [node.id]: 'rm' }, explain: {
        action: en() ? `${target} has no right subtree and is the maximum → <span class="warn">no successor</span>.` : `${target} n'a pas de sous-arbre droit et est le maximum → <span class="warn">pas de successeur</span>.`,
        reasoning: en() ? `${target} is the largest key in the BST. There is no key greater than it.` : `${target} est la plus grande clé de l'ABR. Il n'y a pas de clé supérieure.`
      }})
    }
  }
  return steps
}

function genDeleteSteps() {
  nextId = 0
  const vals = getValues()
  let root = buildTreeFromValues(vals)
  const target = parseInt(searchVal.value)
  if (!root || isNaN(target)) return [{ tree: clone(root), hl: {}, explain: {
    action: en() ? 'Enter a key in the search field to delete it.' : 'Entrez une clé à supprimer.',
    reasoning: ''
  }}]

  const steps = []
  const node = findNode(root, target)
  if (!node) {
    steps.push({ tree: clone(root), hl: {}, explain: {
      action: en() ? `Key ${target} not found in the tree.` : `Clé ${target} non trouvée.`,
      reasoning: ''
    }})
    return steps
  }

  const hasLeft = !!node.left, hasRight = !!node.right
  const caseNum = !hasLeft && !hasRight ? 1 : (hasLeft && hasRight ? 3 : 2)
  const caseLabel = { 1: en() ? 'Leaf (no children)' : 'Feuille (pas d\'enfants)', 2: en() ? 'One child' : 'Un enfant', 3: en() ? 'Two children' : 'Deux enfants' }

  steps.push({ tree: clone(root), hl: { [node.id]: 'rm' }, explain: {
    action: en() ? `Delete <strong>${target}</strong> — ${caseLabel[caseNum]} (Case ${caseNum}).` : `Supprimer <strong>${target}</strong> — ${caseLabel[caseNum]} (Cas ${caseNum}).`,
    reasoning: en()
      ? `BST deletion has 3 cases:<br>1) <strong>Leaf:</strong> just remove it.<br>2) <strong>One child:</strong> replace the node with its only child ("transplant").<br>3) <strong>Two children:</strong> replace the node's key with its <span class="formula">in-order successor</span>, then delete the successor (which falls into case 1 or 2).`
      : `La suppression ABR a 3 cas :<br>1) <strong>Feuille :</strong> simplement la retirer.<br>2) <strong>Un enfant :</strong> remplacer le nœud par son seul enfant (« greffe »).<br>3) <strong>Deux enfants :</strong> remplacer la clé par son <span class="formula">successeur in-ordre</span>, puis supprimer le successeur (cas 1 ou 2).`
  }})

  if (caseNum === 1) {
    steps.push({ tree: clone(root), hl: { [node.id]: 'rm' }, explain: {
      action: en() ? `Case 1: ${target} is a leaf. Remove it directly.` : `Cas 1 : ${target} est une feuille. Le retirer directement.`,
      reasoning: en() ? `No children to worry about. Just set the parent's pointer to null.` : `Pas d'enfants. Mettre le pointeur du parent à null.`
    }})
    // Actually remove
    root = deleteNode(root, target)
    steps.push({ tree: clone(root), hl: {}, explain: {
      action: en() ? `✓ ${target} deleted.` : `✓ ${target} supprimé.`,
      reasoning: ''
    }})
  } else if (caseNum === 2) {
    const child = hasLeft ? node.left : node.right
    const side = hasLeft ? (en() ? 'left' : 'gauche') : (en() ? 'right' : 'droite')
    steps.push({ tree: clone(root), hl: { [node.id]: 'rm', [child.id]: 'found' }, explain: {
      action: en() ? `Case 2: ${target} has one child (${side}: ${child.key}). Replace ${target} with ${child.key}.` : `Cas 2 : ${target} a un enfant (${side} : ${child.key}). Remplacer ${target} par ${child.key}.`,
      reasoning: en() ? `"Transplant" — the child takes the deleted node's place. All BST properties are preserved because the child's entire subtree was already on the correct side.` : `« Greffe » — l'enfant prend la place du nœud supprimé. Les propriétés ABR sont préservées car tout le sous-arbre de l'enfant était déjà du bon côté.`
    }})
    root = deleteNode(root, target)
    steps.push({ tree: clone(root), hl: {}, explain: {
      action: en() ? `✓ ${target} deleted, replaced by ${child.key}.` : `✓ ${target} supprimé, remplacé par ${child.key}.`,
      reasoning: ''
    }})
  } else {
    // Two children: find successor
    const succ = findMin(node.right)
    steps.push({ tree: clone(root), hl: { [node.id]: 'rm', [succ.id]: 'found' }, explain: {
      action: en() ? `Case 3: ${target} has two children. Find in-order successor: <strong>${succ.key}</strong> (minimum of right subtree).` : `Cas 3 : ${target} a deux enfants. Successeur in-ordre : <strong>${succ.key}</strong> (minimum du sous-arbre droit).`,
      reasoning: en()
        ? `The successor ${succ.key} is guaranteed to have <span class="formula">at most one child</span> (no left child — otherwise it wouldn't be the minimum). So deleting it is easy (case 1 or 2).`
        : `Le successeur ${succ.key} a <span class="formula">au plus un enfant</span> (pas d'enfant gauche — sinon il ne serait pas le minimum). Donc le supprimer est facile (cas 1 ou 2).`
    }})
    steps.push({ tree: clone(root), hl: { [node.id]: 'sw', [succ.id]: 'sw' }, explain: {
      action: en() ? `Copy ${succ.key} into the node where ${target} was, then delete the successor's original node.` : `Copier ${succ.key} dans le nœud où était ${target}, puis supprimer le nœud original du successeur.`,
      reasoning: en() ? `We don't move the node — we overwrite the key. Then delete the successor from the right subtree (which is now case 1 or 2).` : `On ne déplace pas le nœud — on écrase la clé. Puis on supprime le successeur du sous-arbre droit (maintenant cas 1 ou 2).`
    }})
    root = deleteNode(root, target)
    steps.push({ tree: clone(root), hl: {}, explain: {
      action: en() ? `✓ ${target} deleted. ${succ.key} now occupies its position.` : `✓ ${target} supprimé. ${succ.key} occupe maintenant sa position.`,
      reasoning: en() ? `The BST property is preserved: ${succ.key} was the smallest key larger than ${target}, so it correctly separates the left and right subtrees.` : `La propriété ABR est préservée : ${succ.key} était la plus petite clé supérieure à ${target}, donc il sépare correctement les sous-arbres gauche et droit.`
    }})
  }
  return steps
}

function deleteNode(root, key) {
  if (!root) return null
  if (key < root.key) { root.left = deleteNode(root.left, key); return root }
  if (key > root.key) { root.right = deleteNode(root.right, key); return root }
  if (!root.left) return root.right
  if (!root.right) return root.left
  const succ = findMin(root.right)
  root.key = succ.key
  root.right = deleteNode(root.right, succ.key)
  return root
}

// ── Mode & rebuild ──
function rebuild() {
  const generators = { insert: genInsertSteps, traversal: genTraversalSteps, successor: genSuccessorSteps, delete: genDeleteSteps }
  stepper.setSteps((generators[mode.value] || genInsertSteps)())
}

function setMode(m) { mode.value = m; rebuild() }

watch([lang, traversalType], rebuild)
onMounted(() => { rebuild(); document.addEventListener('keydown', onKey) })
onUnmounted(() => document.removeEventListener('keydown', onKey))

function onKey(e) {
  if (e.target.tagName === 'INPUT') return
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); stepper.next() }
  if (e.key === 'ArrowLeft') { e.preventDefault(); stepper.prev() }
}

// ── Panel content ──
const panelContent = {
  insert: { en: { title: 'BST Insert', items: ['Compare key with current node', 'If smaller → go left, if larger → go right', 'When you reach a null child → insert there', 'Cost: O(h) where h is tree height', 'Worst case: sorted input → h = n−1 → O(n)'] },
    fr: { title: 'Insertion ABR', items: ['Comparer la clé avec le nœud courant', 'Si plus petit → aller à gauche, plus grand → à droite', 'Quand on atteint un enfant null → insérer là', 'Coût : O(h) où h est la hauteur', 'Pire cas : entrée triée → h = n−1 → O(n)'] } },
  traversal: { en: { title: 'Traversals', items: ['In-order (L→Root→R): gives sorted output on BST', 'Pre-order (Root→L→R): useful for copying/serializing', 'Post-order (L→R→Root): useful for deletion/cleanup', 'All traversals visit every node once → O(n)'] },
    fr: { title: 'Parcours', items: ['In-ordre (G→Racine→D) : donne sortie triée sur ABR', 'Pré-ordre (Racine→G→D) : utile pour copier/sérialiser', 'Post-ordre (G→D→Racine) : utile pour suppression', 'Tous les parcours visitent chaque nœud une fois → O(n)'] } },
  successor: { en: { title: 'Successor Algorithm', items: ['Successor = smallest key > x', 'Case 1: right child exists → subtree_minimum(right)', 'Case 2: no right child → walk up until you came from a left child', 'subtree_minimum: descend left until left == null', 'Predecessor is symmetric (largest key < x)'] },
    fr: { title: 'Algorithme du successeur', items: ['Successeur = plus petite clé > x', 'Cas 1 : enfant droit existe → subtree_minimum(droite)', 'Cas 2 : pas d\'enfant droit → remonter jusqu\'à venir de la gauche', 'subtree_minimum : descendre à gauche jusqu\'à left == null', 'Prédécesseur est symétrique (plus grande clé < x)'] } },
  delete: { en: { title: 'BST Delete — 3 Cases', items: ['Case 1 (leaf): remove directly', 'Case 2 (one child): transplant — child replaces node', 'Case 3 (two children): replace key with in-order successor, then delete successor', 'Successor has at most 1 child → deletion reduces to case 1 or 2', 'Cost: O(h) — same as search'] },
    fr: { title: 'Suppression ABR — 3 Cas', items: ['Cas 1 (feuille) : retirer directement', 'Cas 2 (un enfant) : greffe — l\'enfant remplace le nœud', 'Cas 3 (deux enfants) : remplacer la clé par le successeur in-ordre, puis supprimer le successeur', 'Le successeur a au plus 1 enfant → suppression se réduit au cas 1 ou 2', 'Coût : O(h) — même que la recherche'] } },
}
</script>

<template>
  <div class="viz-layout">
    <!-- Sidebar -->
    <div class="viz-sidebar">
      <div class="sb-label">{{ en() ? 'Operation' : 'Opération' }}</div>
      <button class="sb-btn" :class="{ active: mode === 'insert' }" @click="setMode('insert')">
        <span class="sb-title">{{ en() ? 'Insert' : 'Insertion' }}</span>
        <span class="sb-sub">{{ en() ? 'Build BST step by step' : 'Construire l\'ABR pas à pas' }}</span>
      </button>
      <button class="sb-btn" :class="{ active: mode === 'traversal' }" @click="setMode('traversal')">
        <span class="sb-title">{{ en() ? 'Traversals' : 'Parcours' }}</span>
        <span class="sb-sub">In / Pre / Post-order</span>
      </button>
      <button class="sb-btn" :class="{ active: mode === 'successor' }" @click="setMode('successor')">
        <span class="sb-title">{{ en() ? 'Successor' : 'Successeur' }}</span>
        <span class="sb-sub">{{ en() ? 'In-order successor algorithm' : 'Algorithme du successeur' }}</span>
      </button>
      <button class="sb-btn" :class="{ active: mode === 'delete' }" @click="setMode('delete')">
        <span class="sb-title">{{ en() ? 'Delete' : 'Suppression' }}</span>
        <span class="sb-sub">{{ en() ? '3 cases' : '3 cas' }}</span>
      </button>

      <div class="sb-sep"></div>
      <div class="sb-input-card">
        <div class="sb-input-label">{{ en() ? 'Input keys' : 'Clés à insérer' }}</div>
        <input class="sb-text-input" v-model="inputVal" placeholder="e.g. 50, 30, 70, 20" @change="rebuild">
        <button class="sb-btn-primary" @click="rebuild">{{ en() ? 'Rebuild' : 'Reconstruire' }}</button>
      </div>

      <template v-if="mode === 'traversal'">
        <div class="sb-sep"></div>
        <div class="sb-input-label" style="padding:0 8px">{{ en() ? 'Traversal type' : 'Type de parcours' }}</div>
        <div class="toggle-group">
          <button class="toggle-btn" :class="{ active: traversalType === 'inorder' }" @click="traversalType = 'inorder'; rebuild()">In</button>
          <button class="toggle-btn" :class="{ active: traversalType === 'preorder' }" @click="traversalType = 'preorder'; rebuild()">Pre</button>
          <button class="toggle-btn" :class="{ active: traversalType === 'postorder' }" @click="traversalType = 'postorder'; rebuild()">Post</button>
        </div>
      </template>

      <template v-if="mode === 'successor' || mode === 'delete'">
        <div class="sb-sep"></div>
        <div class="sb-input-card">
          <div class="sb-input-label">{{ mode === 'successor' ? (en() ? 'Find successor of' : 'Successeur de') : (en() ? 'Delete key' : 'Supprimer la clé') }}</div>
          <div class="sb-row">
            <input class="sb-number-input" type="number" v-model="searchVal" style="width:70px">
            <button class="sb-btn-secondary" @click="rebuild">Go</button>
          </div>
        </div>
      </template>
    </div>

    <!-- Main -->
    <div class="viz-main">
      <BinaryTreeSVG
        v-if="stepper.current.value"
        :root="stepper.current.value.tree"
        :highlights="stepper.current.value.hl || {}"
      />
      <ExplainBox
        :step="stepper.current.value"
        :stepIdx="stepper.idx.value"
        :total="stepper.total.value"
      />
      <StepControls :stepper="stepper" />
    </div>

    <!-- Panel -->
    <div class="viz-panel">
      <div class="panel-title">{{ en() ? 'Reference' : 'Référence' }}</div>
      <div class="teach-card" v-if="panelContent[mode]">
        <h4>{{ panelContent[mode][lang].title }}</h4>
        <ul>
          <li v-for="(item, i) in panelContent[mode][lang].items" :key="i">{{ item }}</li>
        </ul>
      </div>
      <div class="teach-card">
        <h4>{{ en() ? 'BST Complexity' : 'Complexité ABR' }}</h4>
        <div class="cx-line"><span class="cl">{{ en() ? 'Search' : 'Recherche' }}</span><span class="cv">O(h)</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Insert' : 'Insertion' }}</span><span class="cv">O(h)</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Delete' : 'Suppression' }}</span><span class="cv">O(h)</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Traversal' : 'Parcours' }}</span><span class="cv">O(n)</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Best h' : 'Meilleur h' }}</span><span class="cv">⌊log₂ n⌋</span></div>
        <div class="cx-line"><span class="cl">{{ en() ? 'Worst h' : 'Pire h' }}</span><span class="cv">n − 1</span></div>
      </div>
      <div class="teach-card">
        <h4>{{ en() ? 'Exam Tip' : 'Astuce examen' }}</h4>
        <p>{{ en() ? 'Inserting a sorted sequence into an empty BST gives a degenerate tree (linked list). Height = n−1. That\'s why balanced trees (RB, AVL) exist.' : 'Insérer une séquence triée dans un ABR vide donne un arbre dégénéré (liste chaînée). Hauteur = n−1. C\'est pourquoi les arbres équilibrés (RN, AVL) existent.' }}</p>
      </div>
    </div>
  </div>
</template>
