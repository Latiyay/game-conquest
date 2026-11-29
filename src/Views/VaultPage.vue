<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useVaultStore } from '../Stores/VaultStore.js'
import { useGameBrainStore } from '../Stores/GameBrainStore.js'

const vaultStore = useVaultStore()
const gameBrainStore = useGameBrainStore()

const apiSearchQuery = ref('')
const apiSearchResults = ref([])
const apiSearchLoading = ref(false)
const apiSearchError = ref('')
const addingGameId = ref(null)

async function searchGameBrain() {
  const query = apiSearchQuery.value.trim()

  if (!query) {
    apiSearchError.value = 'Please enter a game name.'
    return
  }

  apiSearchLoading.value = true
  apiSearchError.value = ''
  apiSearchResults.value = []

  try {
    const response = await fetch(
      `/api/games?query=${encodeURIComponent(query)}`,
    )

    if (!response.ok) {
      throw new Error('Game search failed.')
    }

    const data = await response.json()
    apiSearchResults.value = data.results ?? []

    if (apiSearchResults.value.length === 0) {
      apiSearchError.value = 'No games found. Try another title.'
    }
  } catch (error) {
    apiSearchError.value = error.message
  } finally {
    apiSearchLoading.value = false
  }
}

async function addApiGame(game) {
  const alreadyAdded = games.value.some(
    (savedGame) =>
      savedGame.gameBrainId === game.id ||
      savedGame.title.toLowerCase() === game.name.toLowerCase(),
  )

  if (alreadyAdded) {
    alert(`${game.name} is already in your ConQuest Vault!`)
    return
  }

  if (addingGameId.value !== null) return

  addingGameId.value = game.id

  const details = await gameBrainStore.getGameDetails(game.id)

  addingGameId.value = null

  const gameToSave = details || {
    id: `gamebrain-${game.id}`,
    gameBrainId: game.id,
    source: 'gamebrain',
    title: game.name,
    status: 'Want to Play',
    image: game.image,
    link: game.link,
    genre: game.genre,
    year: game.year,
    detailsLoaded: false,
  }

  const added = vaultStore.addGame(gameToSave)

  if (!added) {
    alert(`${game.name} is already in your ConQuest Vault!`)
    return
  }

  alert(`${game.name} was added to your ConQuest Vault!`)
}

async function refreshGameDetails(game) {
  if (!game.gameBrainId) return

  if (addingGameId.value !== null) return

  addingGameId.value = game.gameBrainId

  try {
    const details = await gameBrainStore.getGameDetails(game.gameBrainId)

    if (!details) {
      alert('Unable to retrieve game details. Please try again.')
      return
    }

    const updated = vaultStore.updateGame(game.id, details)

    if (updated) {
      alert(`${game.title}'s details have been updated!`)
    }
  } finally {
    addingGameId.value = null
  }
}

function closeGameBrainSearch() {
  apiSearchResults.value = []
  apiSearchQuery.value = ''
  apiSearchError.value = ''
}

const { games } = storeToRefs(vaultStore)

const savedGames = localStorage.getItem('gameConquestVault')

if (savedGames !== null) {
  try {
    const parsedGames = JSON.parse(savedGames)

    if (Array.isArray(parsedGames)) {
      games.value = parsedGames
    }
  } catch (error) {
    console.error('Unable to load saved games:', error)
  }
}

const searchQuery = ref('')

const showAddGameForm = ref(false)

const newGameTitle = ref('')
const newGameStatus = ref('Want to Play')
const showGameDetails = ref(false)
const editingGameId = ref(null)

const newGamePlatforms = ref([])
const newGameGenres = ref([])
const newGameEnergyLevel = ref('')
const newGameExperiences = ref([])
const newGamePlayModes = ref([])
const newGamePlaytime = ref('')
const newGameImage = ref('')

const platformOptions = [
  { value: 'pc', label: 'PC' },
  { value: 'nintendo_switch', label: 'Nintendo Switch' },
  { value: 'nintendo_switch-2', label: 'Nintendo Switch 2' },
  { value: 'playstation', label: 'PlayStation' },
  { value: 'xbox', label: 'Xbox' },
  { value: 'mobile_platform', label: 'Mobile' },
  { value: 'other', label: 'Other' },
]

const genreOptions = [
  { value: 'action', label: 'Action' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'simulation', label: 'Simulation' },
  { value: 'role_playing', label: 'RPG' },
  { value: 'puzzle', label: 'Puzzle' },
  { value: 'strategy', label: 'Strategy' },
  { value: 'casual', label: 'Casual' },
  { value: 'sports', label: 'Sports' },
  { value: 'racing', label: 'Racing' },
  { value: 'platformer', label: 'Platformer' },
  { value: 'shooter', label: 'Shooter' },
  { value: 'fighting', label: 'Fighting' },
  { value: 'sandbox', label: 'Sandbox' },
  { value: 'management', label: 'Management' },
  { value: 'horror', label: 'Horror' },
  { value: 'other', label: 'Other' },
]

const energyOptions = [
  { value: 'low', label: 'Low — Relaxing' },
  { value: 'medium', label: 'Medium — Engaging' },
  { value: 'high', label: 'High — Intense' },
]

const experienceOptions = [
  'Relaxing & Cozy',
  'Adventure & Exploration',
  'Action & Challenge',
  'Strategy & Problem Solving',
  'Story & Immersion',
]

const playModeOptions = [
  { value: 'single_player', label: 'Single Player' },
  { value: 'two_players', label: 'Two Players' },
  { value: 'multiplayer', label: 'Group Multiplayer' },
  { value: 'local_multiplayer', label: 'Local Multiplayer' },
  { value: 'co_op', label: 'Co-Op' },
  { value: 'online_co_op', label: 'Online Co-Op' },
  { value: 'local_co_op', label: 'Local Co-Op' },
  { value: 'splitscreen', label: 'Split Screen' },
]

function openAddGameForm() {
  resetGameForm()
  showAddGameForm.value = true
}

function resetGameForm() {
  editingGameId.value = null

  newGameTitle.value = ''
  newGameStatus.value = 'Want to Play'
  newGamePlatforms.value = []
  newGameGenres.value = []
  newGameEnergyLevel.value = ''
  newGameExperiences.value = []
  newGamePlayModes.value = []
  newGamePlaytime.value = ''
  newGameImage.value = ''

  showGameDetails.value = false
  showAddGameForm.value = false
}

function editGameDetails(game) {
  editingGameId.value = game.id

  newGameTitle.value = game.title
  newGameStatus.value = game.status
  newGamePlatforms.value = [...(game.platforms || [])]
  newGameGenres.value = [...(game.genres || [])]
  newGameEnergyLevel.value = game.energyLevel || ''
  newGameExperiences.value = [...(game.experiences || [])]
  newGamePlayModes.value = [...(game.playModes || [])]
  newGamePlaytime.value = game.playtime ?? ''
  newGameImage.value = game.image || ''

  showAddGameForm.value = true
  showGameDetails.value = true
}

function addGame() {
  const title = newGameTitle.value.trim()

  if (!title) {
    alert('Please enter a game title.')
    return
  }

  const playtime =
    newGamePlaytime.value === '' ? null : Number(newGamePlaytime.value)

  if (playtime !== null && (!Number.isFinite(playtime) || playtime < 0)) {
    alert('Please enter a valid estimated playtime.')
    return
  }

  const game = {
    id: editingGameId.value ?? Date.now(),
    gameBrainId: null,
    source: 'manual',
    title: title,
    status: newGameStatus.value,
    image: newGameImage.value.trim(),
    link: '',
    genre: newGameGenres.value[0] || '',
    genres: [...newGameGenres.value],
    platforms: [...newGamePlatforms.value],
    energyLevel: newGameEnergyLevel.value,
    experiences: [...newGameExperiences.value],
    playModes: [...newGamePlayModes.value],
    playtime: playtime,
    themes: [],
    tags: [],
    detailsLoaded: true,
  }

  if (editingGameId.value !== null) {
    const alreadyAdded = games.value.some(
      (savedGame) =>
        savedGame.id !== editingGameId.value &&
        savedGame.title.toLowerCase() === title.toLowerCase(),
    )

    if (alreadyAdded) {
      alert('This game is already in your ConQuest Vault!')
      return
    }

    const updated = vaultStore.updateGame(editingGameId.value, game)

    if (!updated) {
      alert('Unable to update this game.')
      return
    }

    vaultStore.updateStatus(editingGameId.value, newGameStatus.value)

    alert('Game details updated successfully!')
  } else {
    if (!vaultStore.addGame(game)) {
      alert('This game is already in your ConQuest Vault!')
      return
    }
  }

  resetGameForm()
  selectedStatus.value = 'All Games'
  searchQuery.value = ''
}

function removeGame(game) {
  const confirmed = window.confirm(
    `Are you sure you want to remove "${game.title}" from your ConQuest Vault?`,
  )

  if (confirmed) {
    vaultStore.removeGame(game.id)
  }
}

const selectedStatus = ref('All Games')

const filters = ['All Games', 'Want to Play', 'Currently Playing', 'Completed']

const filteredGames = computed(() => {
  return games.value.filter((game) => {
    const matchesStatus =
      selectedStatus.value === 'All Games' ||
      game.status === selectedStatus.value

    const matchesSearch = game.title
      .toLowerCase()
      .includes(searchQuery.value.trim().toLowerCase())

    return matchesStatus && matchesSearch
  })
})
</script>

<template>
  <main class="min-h-screen bg-[#FFF8FB] px-6 py-10 text-[#475569]">
    <div class="mx-auto max-w-5xl">
      <h1 class="mb-10 text-3xl font-bold">My ConQuest Vault</h1>

      <!-- Search GameBrain -->
      <div class="mb-8 rounded-xl bg-sky-100 p-6">
        <h2 class="mb-3 text-xl font-bold">Discover New Games</h2>

        <p class="mb-4 text-sm">
          Search for games to add to your ConQuest Vault!
        </p>

        <form class="flex flex-wrap gap-3" @submit.prevent="searchGameBrain">
          <input
            v-model="apiSearchQuery"
            type="text"
            placeholder="Search GameBrain..."
            class="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-3"
          />

          <button
            type="submit"
            :disabled="apiSearchLoading"
            class="rounded-lg bg-pink-300 px-6 py-3 font-semibold hover:bg-pink-400 disabled:opacity-50"
          >
            {{ apiSearchLoading ? 'Searching...' : 'Find Games' }}
          </button>
        </form>

        <p v-if="apiSearchError" class="mt-3 text-sm text-red-600">
          {{ apiSearchError }}
        </p>

        <div
          v-if="apiSearchResults.length > 0"
          class="mt-3 flex items-center justify-between"
        >
          <p class="text-sm">Found {{ apiSearchResults.length }} games!</p>

          <button
            type="button"
            @click="closeGameBrainSearch"
            aria-label="Close search results"
            title="Close search results"
            class="flex h-7 w-7 items-center justify-center rounded-full text-xl text-slate-500 hover:bg-pink-200 hover:text-slate-700"
          >
            &times;
          </button>
        </div>

        <!-- GameBrain Search Results -->
        <div
          v-if="apiSearchResults.length > 0"
          class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div
            v-for="game in apiSearchResults"
            :key="game.id"
            class="overflow-hidden rounded-xl bg-white p-4 shadow-sm"
          >
            <!-- Game Cover -->
            <img
              v-if="game.image"
              :src="game.image"
              :alt="`${game.name} cover`"
              class="h-44 w-full rounded-lg bg-sky-50 object-contain"
            />

            <!-- Game Information -->
            <h3 class="mt-3 text-lg font-bold text-slate-700">
              {{ game.name }}
            </h3>

            <p class="mt-2 text-sm text-slate-600">
              Genre: {{ game.genre || 'Unknown' }}
            </p>

            <p class="mt-1 text-sm text-slate-600">
              Year: {{ game.year || 'Unknown' }}
            </p>

            <!-- Game Buttons -->
            <div class="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                @click="addApiGame(game)"
                :disabled="addingGameId !== null"
                class="rounded-lg bg-pink-300 px-4 py-3 font-semibold text-slate-700 hover:bg-pink-400"
              >
                {{
                  addingGameId === game.id ? 'Adding Game...' : 'Add to Vault'
                }}
              </button>

              <a
                v-if="game.link"
                :href="game.link"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center rounded-lg bg-sky-100 px-4 py-3 font-semibold text-slate-700 hover:bg-sky-200"
              >
                View Details ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="mb-4 flex flex-wrap gap-3">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search for a game..."
          class="min-w-0 flex-1 rounded-lg border border-sky-200 bg-white px-5 py-3 outline-none focus:border-pink-300"
        />

        <button
          type="button"
          class="rounded-lg bg-sky-200 px-6 py-3 font-semibold hover:bg-sky-300"
        >
          Search
        </button>

        <button
          type="button"
          @click="openAddGameForm"
          class="rounded-lg bg-purple-200 px-6 py-3 font-semibold hover:bg-purple-300"
        >
          Add Game
        </button>
      </div>

      <div
        v-if="showAddGameForm"
        class="mb-8 rounded-xl border border-purple-200 bg-white p-6"
      >
        <h2 class="mb-4 text-xl font-bold">
          {{
            editingGameId !== null
              ? 'Edit Game Details'
              : 'Add a Game to Your Vault'
          }}
        </h2>

        <div class="mb-4">
          <label for="gameTitle" class="mb-2 block font-semibold">
            Game Title
          </label>

          <input
            id="gameTitle"
            v-model="newGameTitle"
            type="text"
            placeholder="Enter a game title..."
            class="w-full rounded-lg border border-sky-200 bg-white px-4 py-3 outline-none focus:border-pink-300"
          />
        </div>

        <div class="mb-4">
          <label for="gameStatus" class="mb-2 block font-semibold">
            Game Status
          </label>

          <select
            id="gameStatus"
            v-model="newGameStatus"
            class="w-full rounded-lg border border-sky-200 bg-white px-4 py-3"
          >
            <option value="Want to Play">Want to Play</option>
            <option value="Currently Playing">Currently Playing</option>
            <option value="Completed">Completed</option>
          </select>

          <!-- Optional Game Details -->
          <div class="mt-4">
            <button
              type="button"
              @click="showGameDetails = !showGameDetails"
              :aria-expanded="showGameDetails"
              class="flex w-full items-center justify-between rounded-lg bg-purple-100 px-4 py-3 font-semibold text-slate-600 transition hover:bg-purple-200"
            >
              <span>Game Details (Optional)</span>
              <span>{{ showGameDetails ? '▲' : '▼' }}</span>
            </button>

            <div
              v-if="showGameDetails"
              class="mt-3 space-y-5 rounded-lg border border-purple-200 bg-white p-4"
            >
              <p class="text-sm text-slate-500">
                Add more information about your game to receive better
                personalized recommendations.
              </p>

              <!-- Game Detail Fields -->
              <!-- Platforms -->
              <div>
                <h3 class="mb-2 font-semibold text-slate-600">Platforms</h3>

                <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <label
                    v-for="platform in platformOptions"
                    :key="platform.value"
                    class="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <input
                      v-model="newGamePlatforms"
                      type="checkbox"
                      :value="platform.value"
                      class="accent-pink-400"
                    />
                    {{ platform.label }}
                  </label>
                </div>
              </div>
              <!-- Genres -->
              <div>
                <h3 class="mb-2 font-semibold text-slate-600">Genres</h3>

                <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <label
                    v-for="genre in genreOptions"
                    :key="genre.value"
                    class="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <input
                      v-model="newGameGenres"
                      type="checkbox"
                      :value="genre.value"
                      class="accent-pink-400"
                    />
                    {{ genre.label }}
                  </label>
                </div>
                <!-- Energy Level -->
                <div>
                  <h3 class="mb-2 font-semibold text-slate-600">
                    Energy Level
                  </h3>

                  <div class="grid gap-2">
                    <label
                      v-for="energy in energyOptions"
                      :key="energy.value"
                      class="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        v-model="newGameEnergyLevel"
                        type="radio"
                        name="gameEnergyLevel"
                        :value="energy.value"
                        class="accent-pink-400"
                      />
                      {{ energy.label }}
                    </label>
                  </div>
                </div>
                <!-- Game Experience -->
                <div>
                  <h3 class="mb-2 font-semibold text-slate-600">
                    Game Experience
                  </h3>

                  <div class="grid gap-2 sm:grid-cols-2">
                    <label
                      v-for="experience in experienceOptions"
                      :key="experience"
                      class="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        v-model="newGameExperiences"
                        type="checkbox"
                        :value="experience"
                        class="accent-pink-400"
                      />
                      {{ experience }}
                    </label>
                  </div>
                </div>
                <!-- Play Modes -->
                <div>
                  <h3 class="mb-2 font-semibold text-slate-600">Play Modes</h3>

                  <div class="grid grid-cols-2 gap-2">
                    <label
                      v-for="mode in playModeOptions"
                      :key="mode.value"
                      class="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        v-model="newGamePlayModes"
                        type="checkbox"
                        :value="mode.value"
                        class="accent-pink-400"
                      />
                      {{ mode.label }}
                    </label>
                  </div>
                </div>
                <!-- Estimated Playtime -->
                <div>
                  <label
                    for="gamePlaytime"
                    class="mb-2 block font-semibold text-slate-600"
                  >
                    Estimated Total Playtime (Hours)
                  </label>

                  <input
                    id="gamePlaytime"
                    v-model.number="newGamePlaytime"
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="e.g. 25"
                    class="w-full rounded-lg border border-sky-200 bg-sky-50 px-3 py-2"
                  />

                  <p class="mt-1 text-xs text-slate-500">
                    Enter the estimated total hours you expect to spend playing
                    this game.
                  </p>
                </div>
                <!-- Cover Image -->
                <div>
                  <label
                    for="gameImage"
                    class="mb-2 block font-semibold text-slate-600"
                  >
                    Cover Image URL
                  </label>

                  <input
                    id="gameImage"
                    v-model="newGameImage"
                    type="url"
                    placeholder="https://..."
                    class="w-full rounded-lg border border-sky-200 bg-sky-50 px-3 py-2"
                  />

                  <p class="mt-1 text-xs text-slate-500">
                    Leave blank to use the default game cover.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          @click="addGame"
          class="mr-3 rounded-lg bg-sky-200 px-5 py-2 font-semibold hover:bg-sky-300"
        >
          {{ editingGameId !== null ? 'Save Changes' : 'Save Game' }}
        </button>

        <button
          type="button"
          @click="resetGameForm"
          class="rounded-lg bg-pink-300 px-5 py-2 hover:bg-pink-400"
        >
          Close
        </button>
      </div>

      <div class="mb-8 flex flex-wrap gap-3">
        <button
          v-for="filter in filters"
          :key="filter"
          type="button"
          @click="selectedStatus = filter"
          :aria-pressed="selectedStatus === filter"
          class="rounded-lg px-5 py-2 transition hover:opacity-80"
          :class="[
            {
              'All Games': 'bg-sky-200',
              'Want to Play': 'bg-pink-300',
              'Currently Playing': 'bg-sky-100',
              Completed: 'bg-purple-200',
            }[filter],
            selectedStatus === filter
              ? 'ring-2 ring-slate-500 ring-offset-2'
              : '',
          ]"
        >
          {{ filter }}
        </button>
      </div>

      <div
        v-if="filteredGames.length === 0"
        class="rounded-xl border border-dashed border-pink-200 bg-white p-8 text-center"
      >
        <p class="text-lg font-semibold">No ConQuests Found! 🎮</p>
        <p class="mt-2 text-sm text-slate-500">
          Your next adventure is waiting! Discover new games above and add them
          to your ConQuest Vault.
        </p>
      </div>

      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="game in filteredGames"
          :key="game.id"
          class="flex flex-col rounded-xl border border-pink-200 bg-white p-4"
        >
          <div class="mb-4">
            <img
              v-if="game.image"
              :src="game.image"
              :alt="`${game.title} cover`"
              class="h-44 w-full rounded-lg bg-sky-50 object-contain"
            />

            <div
              v-else
              class="flex h-44 items-center justify-center rounded-lg bg-sky-100"
            >
              Game Cover
            </div>
          </div>

          <h3 class="mt-3 text-xl font-bold text-slate-700">
            {{ game.title }}
          </h3>

          <!-- Bottom Controls -->
          <div class="mt-auto pt-4">
            <label
              :for="`status-${game.id}`"
              class="mb-2 block text-sm font-semibold"
            >
              Game Status
            </label>

            <select
              :id="`status-${game.id}`"
              v-model="game.status"
              class="w-full rounded-lg border border-sky-200 px-3 py-2 text-sm outline-none"
              :class="{
                'bg-sky-100': game.status === 'Currently Playing',
                'bg-pink-300': game.status === 'Want to Play',
                'bg-purple-200': game.status === 'Completed',
              }"
            >
              <option value="Want to Play">Want to Play</option>
              <option value="Currently Playing">Currently Playing</option>
              <option value="Completed">Completed</option>
            </select>

            <!-- Game Details Update -->
            <div class="flex min-h-8 items-center justify-center">
              <button
                v-if="game.gameBrainId && !game.detailsLoaded"
                type="button"
                @click="refreshGameDetails(game)"
                :disabled="addingGameId !== null"
                class="text-xs font-medium text-purple-600 transition hover:text-purple-800 hover:underline disabled:opacity-50"
              >
                {{
                  addingGameId === game.gameBrainId
                    ? 'Updating Details...'
                    : '↻ Update Game Details'
                }}
              </button>

              <span
                v-else-if="game.gameBrainId && game.detailsLoaded"
                class="text-xs text-slate-500"
              >
                ✓ Game details up to date
              </span>

              <button
                v-else-if="!game.gameBrainId"
                type="button"
                @click="editGameDetails(game)"
                class="text-xs font-medium text-purple-600 transition hover:text-purple-800 hover:underline"
              >
                ✎ Edit Game Details
              </button>
            </div>

            <!-- Saved Game Actions -->
            <div class="mt-3 flex gap-3">
              <a
                v-if="game.link"
                :href="game.link"
                target="_blank"
                rel="noopener noreferrer"
                class="flex flex-1 items-center justify-center rounded-lg bg-sky-100 px-3 py-3 text-center font-semibold text-slate-700 hover:bg-sky-200"
              >
                View Details ↗
              </a>

              <button
                type="button"
                @click="removeGame(game)"
                class="flex-1 rounded-lg border border-pink-300 bg-white px-3 py-3 font-semibold text-pink-600 hover:bg-pink-50"
              >
                Remove Game
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
