<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useVaultStore } from '../Stores/VaultStore.js'

const vaultStore = useVaultStore()
const { games } = storeToRefs(vaultStore)

const totalGames = computed(() => games.value.length)

const wantToPlay = computed(
  () => games.value.filter((game) => game.status === 'Want to Play').length,
)

const currentlyPlaying = computed(
  () =>
    games.value.filter((game) => game.status === 'Currently Playing').length,
)

const completedGames = computed(
  () => games.value.filter((game) => game.status === 'Completed').length,
)
const completionPercentage = computed(() => {
  if (totalGames.value === 0) return 0

  return Math.round((completedGames.value / totalGames.value) * 100)
})

function getMostCollected(field) {
  const counts = {}

  games.value.forEach((game) => {
    let values = game[field] || []

    if (field === 'genres' && !values.length && game.genre) {
      values = [game.genre]
    }

    const uniqueValues = []

    for (const value of values) {
      const normalizedValue = value
        .toLowerCase()
        .trim()
        .replace(/[\s-]+/g, '_')

      if (!uniqueValues.includes(normalizedValue)) {
        uniqueValues.push(normalizedValue)
      }
    }

    uniqueValues.forEach((value) => {
      if (value) {
        counts[value] = (counts[value] || 0) + 1
      }
    })
  })

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])

  if (!sorted.length) return 'Not enough data'

  return sorted[0][0]
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

const topGenre = computed(() => getMostCollected('genres'))

const topPlatform = computed(() => getMostCollected('platforms'))
const backlogGames = computed(() =>
  games.value.filter((game) => game.status !== 'Completed'),
)

const knownBacklogGames = computed(() =>
  backlogGames.value.filter(
    (game) =>
      typeof game.playtime === 'number' &&
      Number.isFinite(game.playtime) &&
      game.playtime >= 0,
  ),
)

const backlogPlaytime = computed(() => {
  let total = 0

  for (const game of knownBacklogGames.value) {
    total += game.playtime
  }

  return Math.round(total)
})

const gameBrainGames = computed(
  () =>
    games.value.filter(
      (game) => game.source === 'gamebrain' || Boolean(game.gameBrainId),
    ).length,
)

const manualGames = computed(
  () =>
    games.value.filter(
      (game) => game.source !== 'gamebrain' && !game.gameBrainId,
    ).length,
)
</script>

<template>
  <main class="min-h-screen bg-[#FFF8FB] px-6 py-10 text-[#475569]">
    <div class="mx-auto max-w-5xl">
      <h1 class="mb-4 text-3xl font-bold">My ConQuest Stats</h1>

      <p class="mb-10 text-lg">
        Track your gaming journey and celebrate your progress!
      </p>

      <!-- Statistics Cards -->
      <div class="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <!-- Total Games -->
        <div class="rounded-xl bg-sky-100 p-6 shadow-sm">
          <span class="text-3xl">🎮</span>
          <p class="mt-3 text-4xl font-bold">
            {{ totalGames }}
          </p>
          <h2 class="mt-2 font-semibold">Total Games</h2>
        </div>

        <!-- Want to Play -->
        <div class="rounded-xl bg-pink-100 p-6 shadow-sm">
          <span class="text-3xl">📚</span>
          <p class="mt-3 text-4xl font-bold">
            {{ wantToPlay }}
          </p>
          <h2 class="mt-2 font-semibold">Want to Play</h2>
        </div>

        <!-- Currently Playing -->
        <div class="rounded-xl bg-purple-100 p-6 shadow-sm">
          <span class="text-3xl">🕹️</span>
          <p class="mt-3 text-4xl font-bold">
            {{ currentlyPlaying }}
          </p>
          <h2 class="mt-2 font-semibold">Currently Playing</h2>
        </div>

        <!-- Completed -->
        <div class="rounded-xl bg-green-100 p-6 shadow-sm">
          <span class="text-3xl">🏆</span>
          <p class="mt-3 text-4xl font-bold">
            {{ completedGames }}
          </p>
          <h2 class="mt-2 font-semibold">Completed</h2>
        </div>
      </div>
      <!-- ConQuest Progress -->
      <div
        class="mb-8 rounded-xl border border-purple-200 bg-white p-6 shadow-sm"
      >
        <h2 class="mb-5 text-xl font-bold">ConQuest Progress</h2>

        <div class="mb-3 flex items-center justify-between">
          <span class="font-medium">Games Completed</span>

          <span class="text-2xl font-bold text-purple-600">
            {{ completionPercentage }}%
          </span>
        </div>

        <div
          class="h-5 overflow-hidden rounded-full bg-purple-100"
          role="progressbar"
          aria-label="Games completed"
          :aria-valuenow="completionPercentage"
          :aria-valuemin="0"
          :aria-valuemax="100"
        >
          <div
            class="h-full rounded-full bg-purple-400 transition-all duration-500"
            :style="{ width: `${completionPercentage}%` }"
          ></div>
        </div>

        <p class="mt-4 text-sm text-slate-500">
          You've completed {{ completedGames }} out of {{ totalGames }} games in
          your ConQuest Vault!
        </p>

        <p class="mt-2 font-medium text-purple-600">
          {{
            totalGames === 0
              ? 'Add some games to begin your ConQuest!'
              : completionPercentage === 100
                ? 'Amazing! You completed your entire Vault!'
                : 'Every game is a new adventure. Keep going!'
          }}
        </p>
      </div>
      <!-- Your Gaming Profile -->
      <div class="rounded-xl bg-sky-100 p-6 shadow-sm">
        <h2 class="mb-2 text-xl font-bold">Your Gaming Profile</h2>

        <p class="mb-6 text-sm text-slate-500">
          Discover what your ConQuest Vault says about you!
        </p>

        <div class="divide-y divide-sky-200">
          <!-- Most Collected Genre -->
          <div class="flex flex-wrap items-center justify-between gap-2 py-4">
            <span class="font-medium"> 🎮 Most Collected Genre </span>
            <span class="font-bold text-purple-700">
              {{ topGenre }}
            </span>
          </div>

          <!-- Most Collected Platform -->
          <div class="flex flex-wrap items-center justify-between gap-2 py-4">
            <span class="font-medium"> 🖥️ Most Collected Platform </span>
            <span class="font-bold text-purple-700">
              {{ topPlatform }}
            </span>
          </div>

          <!-- Estimated Backlog Playtime -->
          <div class="py-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-medium"> ⏳ Estimated Backlog Playtime </span>
              <span class="font-bold text-purple-700">
                {{
                  knownBacklogGames.length
                    ? `${backlogPlaytime.toLocaleString()} hours`
                    : backlogGames.length
                      ? 'Not enough data'
                      : '0 hours'
                }}
              </span>
            </div>

            <p class="mt-2 text-xs text-slate-500">
              Based on known playtime estimates for
              {{ knownBacklogGames.length }} of
              {{ backlogGames.length }} unfinished games. Actual remaining
              playtime may vary.
            </p>
          </div>

          <!-- GameBrain Games -->
          <div class="flex flex-wrap items-center justify-between gap-2 py-4">
            <span class="font-medium">
              🌐 Games Discovered Through GameBrain
            </span>
            <span class="font-bold text-purple-700">
              {{ gameBrainGames }}
            </span>
          </div>

          <!-- Manually Added Games -->
          <div class="flex flex-wrap items-center justify-between gap-2 py-4">
            <span class="font-medium"> ✏️ Manually Added Games </span>
            <span class="font-bold text-purple-700">
              {{ manualGames }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
