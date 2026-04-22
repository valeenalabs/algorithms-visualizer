<script setup>
import { inject } from 'vue'
const lang = inject('lang')

const cards = [
  {
    path: '/heap',
    icon: '△',
    title: { en: 'Heaps', fr: 'Tas (Heaps)' },
    desc: {
      en: 'Insert (sift-up), extract-max (sift-down), build-heap O(n), and heap-sort. Step-by-step with array ↔ tree view.',
      fr: 'Insertion (sift-up), extraction-max (sift-down), construction O(n), et tri par tas. Pas à pas avec vue tableau ↔ arbre.'
    },
    tags: ['sift-up', 'sift-down', 'build-heap', 'heap-sort'],
    color: 'var(--accent)',
  },
  {
    path: '/bst',
    icon: '🌳',
    title: { en: 'Binary Search Trees', fr: 'Arbres binaires de recherche' },
    desc: {
      en: 'Insert, search, traversals (in/pre/post-order), successor/predecessor, and deletion with all 3 cases.',
      fr: 'Insertion, recherche, parcours (in/pré/post-ordre), successeur/prédécesseur, et suppression (3 cas).'
    },
    tags: ['insert', 'search', 'traversals', 'successor', 'delete'],
    color: 'var(--green)',
  },
  {
    path: '/hash',
    icon: '#',
    title: { en: 'Hash Tables', fr: 'Tables de hachage' },
    desc: {
      en: 'Chaining and open addressing (linear, quadratic, double hashing). Probe sequences, collisions, load factor, and rehashing.',
      fr: 'Chaînage et adressage ouvert (linéaire, quadratique, double hachage). Séquences de sondage, collisions, facteur de charge.'
    },
    tags: ['chaining', 'linear', 'quadratic', 'double hashing'],
    color: 'var(--blue)',
  },
  {
    path: '/trees',
    icon: '🌲',
    title: { en: 'Tree Concepts', fr: 'Concepts d\'arbres' },
    desc: {
      en: 'Terminology (height, depth, complete/perfect/full), recursive property template, tree reconstruction from traversals.',
      fr: 'Terminologie (hauteur, profondeur, complet/parfait/plein), template de propriété récursive, reconstruction depuis parcours.'
    },
    tags: ['terminology', 'recursion', 'reconstruction'],
    color: 'var(--yellow)',
  },
  {
    path: '/rbtree',
    icon: '◆',
    title: { en: 'Red-Black Trees', fr: 'Arbres rouge-noir' },
    desc: {
      en: 'The 5 properties, height bound proof sketch, and the 3 insertion fix-up cases with step-by-step traces.',
      fr: 'Les 5 propriétés, argument de borne de hauteur, et les 3 cas de correction d\'insertion pas à pas.'
    },
    tags: ['properties', 'height bound', 'insertion cases'],
    color: 'var(--red)',
  },
]
</script>

<template>
  <div class="home">
    <div class="hero">
      <h1>
        <span class="hero-pre">IFT-2008</span>
        <span class="hero-title">{{ lang === 'en' ? 'Data Structures' : 'Structures de données' }}<span class="dot">.</span></span>
      </h1>
      <p class="hero-sub">
        {{ lang === 'en'
          ? 'Interactive visualizers for understanding heaps, BSTs, hash tables, and trees. Step through each algorithm with full explanations.'
          : 'Visualiseurs interactifs pour comprendre les tas, ABR, tables de hachage, et arbres. Parcourez chaque algorithme pas à pas avec des explications complètes.'
        }}
      </p>
    </div>
    <div class="card-grid">
      <router-link
        v-for="card in cards" :key="card.path"
        :to="card.path"
        class="topic-card"
        :style="{ '--card-accent': card.color }"
      >
        <div class="card-icon">{{ card.icon }}</div>
        <h2>{{ card.title[lang] }}</h2>
        <p>{{ card.desc[lang] }}</p>
        <div class="card-tags">
          <span v-for="tag in card.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </router-link>
    </div>
    <div class="home-footer">
      <p>{{ lang === 'en' ? 'Use ← → arrow keys to step through visualizations. Press Space for next step.' : 'Utilisez ← → pour naviguer. Espace pour l\'étape suivante.' }}</p>
    </div>
  </div>
</template>

<style scoped>
.home {
  max-width: 960px;
  margin: 0 auto;
  padding: 40px 24px 60px;
}
.hero { margin-bottom: 36px; }
.hero-pre {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--accent);
  letter-spacing: 0.1em;
  margin-bottom: 4px;
}
.hero-title {
  font-family: var(--font-display);
  font-size: 2.2rem;
  font-weight: 800;
  letter-spacing: -1px;
  line-height: 1.1;
}
.dot { color: var(--accent); }
.hero-sub {
  margin-top: 12px;
  font-size: 0.85rem;
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 560px;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}
.topic-card {
  display: block;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px 18px 14px;
  text-decoration: none;
  transition: all 0.2s;
  cursor: pointer;
}
.topic-card:hover {
  border-color: var(--card-accent);
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.card-icon { font-size: 1.4rem; margin-bottom: 8px; }
.topic-card h2 {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 6px;
  color: var(--text);
}
.topic-card p {
  font-size: 0.72rem;
  color: var(--text-secondary);
  line-height: 1.55;
  margin-bottom: 10px;
}
.card-tags { display: flex; gap: 4px; flex-wrap: wrap; }
.tag {
  font-size: 0.58rem;
  padding: 1px 7px;
  border-radius: 3px;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--muted);
}
.home-footer {
  margin-top: 36px;
  text-align: center;
}
.home-footer p {
  font-size: 0.7rem;
  color: var(--muted);
}
</style>
