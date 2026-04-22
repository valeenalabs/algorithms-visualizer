export const routes = [
  { path: '/', component: () => import('./pages/HomePage.vue'), meta: { title: 'Home' } },
  { path: '/heap', component: () => import('./pages/HeapPage.vue'), meta: { title: 'Heaps' } },
  { path: '/bst', component: () => import('./pages/BSTPage.vue'), meta: { title: 'BST' } },
  { path: '/hash', component: () => import('./pages/HashPage.vue'), meta: { title: 'Hash Tables' } },
  { path: '/trees', component: () => import('./pages/TreeConceptsPage.vue'), meta: { title: 'Tree Concepts' } },
  { path: '/rbtree', component: () => import('./pages/RBTreePage.vue'), meta: { title: 'Red-Black Trees' } },
]

export const navItems = [
  { path: '/', label: { en: 'Home', fr: 'Accueil' }, icon: '⌂' },
  { path: '/heap', label: { en: 'Heaps', fr: 'Tas' }, icon: '△' },
  { path: '/bst', label: { en: 'BST', fr: 'ABR' }, icon: '🌳' },
  { path: '/hash', label: { en: 'Hash Tables', fr: 'Tables de hachage' }, icon: '#' },
  { path: '/trees', label: { en: 'Tree Concepts', fr: 'Concepts d\'arbres' }, icon: '🌲' },
  { path: '/rbtree', label: { en: 'Red-Black', fr: 'Rouge-Noir' }, icon: '◆' },
]
