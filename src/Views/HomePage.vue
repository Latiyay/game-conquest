<script setup>
import { ref, onMounted } from 'vue'

const previewGames = ref([])

const isPreviewPaused = ref(false)

const previewQueries = [
  'Adventure',
  'Simulation',
  'Action',
  'Puzzle',
  'Fantasy',
  'Strategy',
  'Racing',
  'RPG',
]

async function loadPreviewGames() {
  const randomIndex = Math.floor(Math.random() * previewQueries.length)

  const query = previewQueries[randomIndex]

  try {
    const response = await fetch(
      `/api/games?query=${encodeURIComponent(query)}`,
    )

    if (!response.ok) {
      throw new Error('Unable to load game previews.')
    }

    const data = await response.json()

    previewGames.value = (data.results || [])
      .filter((game) => game.image && !game.adult_only)
      .slice(0, 8)
  } catch (error) {
    console.error('Unable to load game previews:', error)
  }
}

onMounted(loadPreviewGames)
</script>

<template>
  <main class="min-h-screen bg-[#FFF8FB] px-6 py-16 text-[#475569]">
    <div class="mx-auto max-w-5xl text-center">
      <h1 class="mb-8 text-4xl font-bold md:text-5xl">
        Your Next Adventure Starts Here!
      </h1>

      <!-- Game Preview Showcase -->
      <section v-if="previewGames.length > 0" class="mb-10">
        <p class="mb-6">Your next ConQuest could be just around the corner!</p>

        <div class="overflow-hidden rounded-xl bg-purple-100 p-4">
          <div class="mb-2 flex justify-end">
            <button
              type="button"
              @click="isPreviewPaused = !isPreviewPaused"
              :aria-label="
                isPreviewPaused ? 'Resume scrolling' : 'Pause scrolling'
              "
              :title="isPreviewPaused ? 'Resume scrolling' : 'Pause scrolling'"
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-200 text-lg hover:bg-purple-300"
            >
              {{ isPreviewPaused ? '▶' : '⏸' }}
            </button>
          </div>
          <div
            class="game-preview-track flex gap-5"
            :class="{ 'preview-paused': isPreviewPaused }"
          >
            <div
              v-for="(game, index) in [...previewGames, ...previewGames]"
              :key="index"
              class="w-40 shrink-0 rounded-xl bg-white p-3 shadow-sm"
            >
              <img
                :src="game.image"
                :alt="`${game.name} cover`"
                class="h-48 w-full rounded-lg bg-sky-50 object-contain"
              />

              <h3 class="mt-3 text-sm font-semibold">
                {{ game.name }}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <p class="mx-auto mb-10 max-w-2xl text-lg">
        Can't decide what to play? Game ConQuest can help you organize your game
        library, find your next adventure, and make the most of the games you
        have at home!
      </p>

      <div class="mb-16 flex flex-wrap justify-center gap-8">
        <RouterLink
          to="/vault"
          class="rounded-xl bg-sky-200 px-8 py-4 font-semibold transition hover:bg-sky-300"
        >
          My ConQuest Vault
        </RouterLink>

        <RouterLink
          to="/find"
          class="rounded-xl bg-pink-300 px-8 py-4 font-semibold transition hover:bg-pink-400"
        >
          Find My ConQuest
        </RouterLink>
      </div>

      <h2 class="mb-8 text-2xl font-bold">How Game ConQuest Works</h2>

      <div class="grid gap-6 md:grid-cols-3">
        <div class="rounded-xl bg-sky-200 p-6">
          <h3 class="mb-3 font-bold">1. Build Your Vault</h3>
          <p>Store and organize your games.</p>
        </div>

        <div class="rounded-xl bg-pink-300 p-6">
          <h3 class="mb-3 font-bold">2. Choose Your Quest</h3>
          <p>Tell us what you're in the mood for.</p>
        </div>

        <div class="rounded-xl bg-purple-200 p-6">
          <h3 class="mb-3 font-bold">3. Start Playing</h3>
          <p>Get a recommendation from your library.</p>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.game-preview-track {
  width: max-content;
  padding-right: 1.25rem;
  animation: scrollGames 40s linear infinite;
}

@keyframes scrollGames {
  from {
    transform: translateX(0);
  }

  to {
    transform: translateX(-50%);
  }
}
.game-preview-track:hover,
.preview-paused {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .game-preview-track {
    animation: none;
  }

  section > div {
    overflow-x: auto;
  }
}
</style>
