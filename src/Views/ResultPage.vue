<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useVaultStore } from '../Stores/VaultStore.js'
import { useGameBrainStore } from '../Stores/GameBrainStore.js'
import { useRecommendationStore } from '../Stores/RecommendationStore.js'

const route = useRoute()
const vaultStore = useVaultStore()
const gameBrainStore = useGameBrainStore()
const recommendationStore = useRecommendationStore()

const selectedSource = route.query.source || 'vault'
const selectedPlatform = route.query.platform || 'Any Platform'
const selectedEnergy = route.query.energy || 'Surprise Me'
const selectedMood = route.query.mood || 'Surprise Me'
const selectedCompany = route.query.company || 'No Preference'
const selectedTime = route.query.time || 'No Preference'

const preferences = {
  platform: selectedPlatform,
  energy: selectedEnergy,
  mood: selectedMood,
  company: selectedCompany,
  time: selectedTime,
}

const { games: vaultGames } = storeToRefs(vaultStore)

const { recommendedGame, matchingGames, currentGameIndex } =
  storeToRefs(recommendationStore)

const isLoading = ref(false)
const isAddingGame = ref(false)
const apiError = ref('')

const recommendationReasons = computed(() => {
  const game = recommendedGame.value

  if (!game) return []

  const reasons = []

  if (selectedPlatform !== 'Any Platform') {
    reasons.push(`Available on your selected platform: ${selectedPlatform}.`)
  }

  if (game.energyScore > 0) {
    reasons.push(`Matches your current energy: ${selectedEnergy}.`)
  }

  if (game.experienceScore > 0) {
    reasons.push(`Matches your preferred experience: ${selectedMood}.`)
  }

  if (selectedCompany !== 'No Preference') {
    reasons.push(
      `Has play modes suited to your company preference: ${selectedCompany}.`,
    )
  }

  if (game.timeScore >= 20) {
    reasons.push(`Estimated playtime matches your preferred time commitment.`)
  } else if (game.timeScore > 0) {
    reasons.push(`Its genre suggests a suitable time commitment.`)
  }

  if (!reasons.length) {
    reasons.push('Selected from games compatible with your preferences.')
  }

  return reasons
})

const discoveryQueries = {
  'Relaxing & Cozy': ['Farming', 'Simulation', 'Puzzle'],

  'Adventure & Exploration': ['Adventure', 'Exploration', 'Open World'],

  'Action & Challenge': ['Action', 'Shooter', 'Platformer'],

  'Strategy & Problem Solving': ['Strategy', 'Puzzle', 'Management'],

  'Story & Immersion': ['RPG', 'Story', 'Fantasy'],

  'Surprise Me': ['Adventure', 'Simulation', 'Strategy', 'Action', 'RPG'],
}

function getDiscoveryQueries() {
  const queries = discoveryQueries[selectedMood] || []

  if (selectedMood === 'Surprise Me') {
    return [...queries].sort(() => Math.random() - 0.5).slice(0, 3)
  }

  return queries
}

async function getApiRecommendations() {
  isLoading.value = true
  apiError.value = ''

  matchingGames.value = []
  recommendedGame.value = null
  currentGameIndex.value = 0

  try {
    const queries = getDiscoveryQueries()

    // Search GameBrain using multiple search terms
    const searchResults = await Promise.all(
      queries.map(async (query) => {
        const response = await fetch(
          `/api/games?query=${encodeURIComponent(query)}`,
        )

        if (!response.ok) {
          throw new Error('Unable to search GameBrain.')
        }

        const data = await response.json()

        return data.results || []
      }),
    )

    // Combine results and remove duplicates
    const uniqueGames = []

    for (let i = 0; i < 10; i++) {
      for (const results of searchResults) {
        const game = results[i]

        if (!game) continue

        const alreadyIncluded = uniqueGames.some((item) => item.id === game.id)

        if (!alreadyIncluded) {
          uniqueGames.push(game)
        }
      }
    }

    // Exclude games already saved in the Vault
    const newGames = uniqueGames.filter(
      (game) =>
        !vaultGames.value.some(
          (savedGame) =>
            savedGame.gameBrainId === game.id ||
            savedGame.title.toLowerCase() === game.name.toLowerCase(),
        ),
    )

    // Limit detail requests to control API usage
    const candidates = newGames.slice(0, 10)

    const detailedGames = []

    // Retrieve detailed game information
    for (const game of candidates) {
      const details = await gameBrainStore.getGameDetails(game.id)

      if (details) {
        detailedGames.push(details)
      }
    }

    if (candidates.length && !detailedGames.length) {
      throw new Error('Unable to retrieve game details.')
    }

    // Apply the five-question recommendation engine
    recommendationStore.selectRecommendations(detailedGames, preferences)
  } catch (error) {
    apiError.value = error.message
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  if (selectedSource === 'api') {
    await getApiRecommendations()
    return
  }

  recommendationStore.selectRecommendations(vaultGames.value, preferences)
})

function tryAnotherGame() {
  recommendationStore.tryAnotherGame()
}

function playThisGame() {
  if (!recommendedGame.value) return

  const game = vaultGames.value.find(
    (item) => item.id === recommendedGame.value.id,
  )

  if (!game) return

  vaultStore.updateStatus(game.id, 'Currently Playing')

  recommendedGame.value = {
    ...recommendedGame.value,
    status: 'Currently Playing',
  }

  alert(`${game.title} is now marked as Currently Playing!`)
}

async function addToVault() {
  if (!recommendedGame.value || isAddingGame.value) return

  const game = recommendedGame.value

  isAddingGame.value = true

  try {
    const details = await gameBrainStore.getGameDetails(game.gameBrainId)

    const added = vaultStore.addGame({
      ...game,
      ...details,
      source: 'gamebrain',
      status: 'Want to Play',
      detailsLoaded: Boolean(details),
    })

    if (!added) {
      alert(`${game.title} is already in your ConQuest Vault!`)
      return
    }

    alert(`${game.title} was added to your ConQuest Vault!`)

    matchingGames.value = matchingGames.value.filter(
      (item) => item.id !== game.id,
    )

    currentGameIndex.value = 0

    recommendedGame.value = matchingGames.value[0] || null
  } finally {
    isAddingGame.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-[#FFF8FB] px-6 py-10 text-[#475569]">
    <div class="mx-auto max-w-4xl">
      <RouterLink
        to="/find"
        class="mb-6 inline-block rounded-lg bg-sky-100 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-sky-200"
      >
        ← Back to Questions
      </RouterLink>

      <h1 class="mb-4 text-3xl font-bold">My Next ConQuest</h1>

      <p class="mb-10 text-lg">Your next adventure is waiting!</p>

      <div class="rounded-xl bg-purple-100 p-8 text-center">
        <h2 class="mb-6 text-2xl font-bold">
          {{
            isLoading
              ? 'Finding Your Next ConQuest...'
              : apiError
                ? 'Something Went Wrong'
                : recommendedGame
                  ? `Your Next Game: ${recommendedGame.title}`
                  : 'No Matching ConQuest Found'
          }}
        </h2>

        <p v-if="isLoading" class="mb-6">
          Searching GameBrain for your next adventure...
        </p>

        <p v-if="apiError" class="mb-6 text-red-600">
          {{ apiError }}
        </p>

        <!-- Game Cover -->
        <div v-if="recommendedGame" class="mx-auto mb-6 max-w-sm">
          <img
            v-if="recommendedGame.image"
            :src="recommendedGame.image"
            :alt="`${recommendedGame.title} cover`"
            class="h-64 w-full rounded-lg bg-sky-100 object-contain shadow-sm"
          />

          <div
            v-else
            class="mx-auto flex h-64 max-w-48 flex-col items-center justify-center gap-3 rounded-lg bg-sky-100 p-4 shadow-sm"
          >
            <span class="text-5xl">🎮</span>
            <span class="font-semibold">
              {{ recommendedGame.title }}
            </span>
          </div>
        </div>

        <div v-if="recommendedGame" class="mx-auto mb-4 max-w-xl">
          <strong>Why This Game?</strong>

          <ul class="mt-3 space-y-3 text-left">
            <li
              v-for="reason in recommendationReasons"
              :key="reason"
              class="flex items-start gap-3"
            >
              <span class="font-bold text-purple-600">✓</span>
              <span>{{ reason }}</span>
            </li>
          </ul>
        </div>

        <p v-else-if="!isLoading && !apiError" class="mx-auto mb-4 max-w-xl">
          {{
            selectedSource === 'vault'
              ? 'No games in your ConQuest Vault match your selected preferences. Try changing your answers, updating your game details, or adding more games to your Vault!'
              : 'No matching games were found in the GameBrain results. Try changing your preferences to discover more games!'
          }}
        </p>

        <div class="flex flex-wrap justify-center gap-4">
          <button
            type="button"
            @click="selectedSource === 'vault' ? playThisGame() : addToVault()"
            :disabled="!recommendedGame || isLoading || isAddingGame"
            class="rounded-lg bg-pink-300 px-6 py-3 font-semibold hover:bg-pink-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{
              isAddingGame
                ? 'Adding Game...'
                : selectedSource === 'vault'
                  ? 'Play This Game'
                  : 'Add to Vault'
            }}
          </button>

          <button
            type="button"
            @click="tryAnotherGame"
            :disabled="matchingGames.length <= 1 || isAddingGame"
            class="rounded-lg bg-sky-200 px-6 py-3 font-semibold hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Try Another Game
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
