<script setup>
import { computed } from 'vue'

const props = defineProps({
  root: { type: Object, default: null },
  highlights: { type: Object, default: () => ({}) }, // id -> 'hl'|'sw'|'cmp'|'rm'|'so'|'found'|'red-node'|'black-node'
  width: { type: Number, default: 600 },
  showNil: { type: Boolean, default: false },
})

const COLORS = {
  hl:    { fill: 'rgba(139,124,246,0.18)', stroke: '#8b7cf6', text: '#8b7cf6' },
  sw:    { fill: 'rgba(91,168,224,0.15)',  stroke: '#5ba8e0', text: '#5ba8e0' },
  cmp:   { fill: 'rgba(224,201,78,0.12)',  stroke: '#e0c94e', text: '#e0c94e' },
  rm:    { fill: 'rgba(224,124,78,0.15)',  stroke: '#e07c4e', text: '#e07c4e' },
  so:    { fill: 'rgba(78,207,130,0.12)',  stroke: '#4ecf82', text: '#4ecf82' },
  found: { fill: 'rgba(78,207,130,0.18)',  stroke: '#4ecf82', text: '#4ecf82' },
  'red-node':   { fill: 'rgba(224,92,92,0.18)',  stroke: '#e05c5c', text: '#e05c5c' },
  'black-node': { fill: '#19191f', stroke: '#e4e2ee', text: '#e4e2ee' },
  default: { fill: '#19191f', stroke: '#26262f', text: '#e4e2ee' },
}

function inorder(node) {
  if (!node) return []
  return [...inorder(node.left), node, ...inorder(node.right)]
}
function maxDepth(node, d = 0) {
  if (!node) return d
  return Math.max(maxDepth(node.left, d + 1), maxDepth(node.right, d + 1))
}
function assignPositions(node, depth, xCounter) {
  if (!node) return {}
  const leftPos = assignPositions(node.left, depth + 1, xCounter)
  const x = xCounter.val++
  const rightPos = assignPositions(node.right, depth + 1, xCounter)
  return { ...leftPos, [node.id]: { x, y: depth }, ...rightPos }
}

const layout = computed(() => {
  if (!props.root) return { positions: {}, nodeCount: 0, depth: 0 }
  const counter = { val: 0 }
  const positions = assignPositions(props.root, 0, counter)
  return { positions, nodeCount: counter.val, depth: maxDepth(props.root) }
})

const nodes = computed(() => props.root ? inorder(props.root) : [])

const R = 18
const svgData = computed(() => {
  const { positions, nodeCount, depth } = layout.value
  if (nodeCount === 0) return { viewBox: '0 0 100 40', edges: [], circles: [] }

  const padX = 40
  const padY = 30
  const gapX = Math.max(44, Math.min(60, (props.width - 2 * padX) / Math.max(nodeCount - 1, 1)))
  const gapY = Math.max(54, Math.min(70, 280 / Math.max(depth, 1)))
  const w = padX * 2 + (nodeCount - 1) * gapX
  const h = padY * 2 + (depth > 0 ? depth * gapY : 0)

  const scaled = {}
  for (const [id, pos] of Object.entries(positions)) {
    scaled[id] = { x: padX + pos.x * gapX, y: padY + pos.y * gapY }
  }

  const edges = []
  const circles = []

  function walk(node) {
    if (!node) return
    const p = scaled[node.id]
    if (node.left && scaled[node.left.id]) {
      const c = scaled[node.left.id]
      edges.push({ x1: p.x, y1: p.y, x2: c.x, y2: c.y })
    }
    if (node.right && scaled[node.right.id]) {
      const c = scaled[node.right.id]
      edges.push({ x1: p.x, y1: p.y, x2: c.x, y2: c.y })
    }
    const hl = props.highlights[node.id] || 'default'
    const col = COLORS[hl] || COLORS.default
    circles.push({ id: node.id, x: p.x, y: p.y, key: node.key, color: col, nodeColor: node.color })
    walk(node.left)
    walk(node.right)
  }
  walk(props.root)

  return { viewBox: `0 0 ${w} ${h}`, edges, circles }
})
</script>

<template>
  <div class="svg-wrap">
    <svg :viewBox="svgData.viewBox" style="display:block;width:100%;">
      <line
        v-for="(e, i) in svgData.edges" :key="'e'+i"
        :x1="e.x1" :y1="e.y1" :x2="e.x2" :y2="e.y2"
        stroke="#26262f" stroke-width="1.5"
      />
      <g v-for="c in svgData.circles" :key="c.id">
        <circle
          :cx="c.x" :cy="c.y" :r="R"
          :fill="c.color.fill" :stroke="c.color.stroke" stroke-width="1.5"
        />
        <!-- inner dot for RB red nodes -->
        <circle
          v-if="c.nodeColor === 'red' && !highlights[c.id]"
          :cx="c.x + R - 5" :cy="c.y - R + 5" r="4"
          fill="#e05c5c" opacity="0.8"
        />
        <text
          :x="c.x" :y="c.y"
          text-anchor="middle" dominant-baseline="central"
          :fill="c.color.text"
          font-family="DM Mono,monospace" font-size="12" font-weight="500"
        >{{ c.key }}</text>
      </g>
    </svg>
  </div>
</template>
