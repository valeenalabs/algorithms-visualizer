<script setup>
import { provide, ref } from 'vue'
import { useRoute } from 'vue-router'
import { navItems } from './router.js'

const lang = ref('en')
provide('lang', lang)

function toggleLang() {
  lang.value = lang.value === 'en' ? 'fr' : 'en'
}

const route = useRoute()
</script>

<template>
  <div class="shell">
    <nav class="topnav">
      <div class="nav-left">
        <router-link to="/" class="nav-logo">
          <span class="logo-text">IFT<span class="logo-dot">.</span>2008</span>
        </router-link>
        <span class="nav-badge">structures &amp; algorithmes</span>
      </div>
      <div class="nav-links">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{ active: route.path === item.path }"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label[lang] }}</span>
        </router-link>
      </div>
      <div class="nav-right">
        <button class="lang-toggle" @click="toggleLang">
          {{ lang === 'en' ? 'FR' : 'EN' }}
        </button>
      </div>
    </nav>
    <main class="page-content">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.topnav {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 20px;
  height: 48px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  z-index: 100;
}
.nav-left {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-right: 8px;
}
.nav-logo {
  text-decoration: none;
}
.logo-text {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.1rem;
  color: var(--text);
  letter-spacing: -0.5px;
}
.logo-dot { color: var(--accent); }
.nav-badge {
  font-size: 0.6rem;
  color: var(--muted);
  background: var(--card);
  border: 1px solid var(--border);
  padding: 1px 8px;
  border-radius: 20px;
  letter-spacing: 0.05em;
  white-space: nowrap;
}
.nav-links {
  display: flex;
  gap: 2px;
  flex: 1;
  overflow-x: auto;
}
.nav-link {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 6px;
  text-decoration: none;
  color: var(--muted);
  font-size: 0.78rem;
  font-family: var(--font-mono);
  transition: all 0.15s;
  white-space: nowrap;
}
.nav-link:hover { color: var(--text); background: var(--card); }
.nav-link.active { color: var(--accent); background: var(--accent-dim); }
.nav-icon { font-size: 0.85rem; }
.nav-label { }
.nav-right { margin-left: auto; }
.lang-toggle {
  padding: 4px 12px;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--muted);
  border-radius: 5px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  cursor: pointer;
  transition: all 0.15s;
  font-weight: 500;
  letter-spacing: 0.05em;
}
.lang-toggle:hover { color: var(--text); border-color: var(--accent); }
.page-content {
  flex: 1;
  overflow: hidden;
}

@media (max-width: 800px) {
  .nav-badge { display: none; }
  .nav-label { display: none; }
  .nav-link { padding: 6px 8px; }
  .nav-icon { font-size: 1rem; }
}
</style>
