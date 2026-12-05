<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const gameSource = ref('vault')
const gamePlatform = ref('')
const gameEnergy = ref('')
const gameMood = ref('')
const gameCompany = ref('')
const playTime = ref('')

const router = useRouter()

function findMyConQuest() {
  if (
    !gamePlatform.value ||
    !gameEnergy.value ||
    !gameMood.value ||
    !gameCompany.value ||
    !playTime.value
  ) {
    alert('Please answer all five questions first!')
    return
  }

  router.push({
    path: '/result',
    query: {
      source: gameSource.value,
      platform: gamePlatform.value,
      energy: gameEnergy.value,
      mood: gameMood.value,
      company: gameCompany.value,
      time: playTime.value,
    },
  })
}
</script>

<template>
  <main class="min-h-screen bg-[#FFF8FB] px-6 py-10 text-[#475569]">
    <div class="mx-auto max-w-4xl">
      <h1 class="mb-4 text-3xl font-bold">Find My ConQuest</h1>

      <p class="mb-10 text-lg">
        Not sure what to play? Just answer a few questions, and we'll help you
        find your next adventure!
      </p>

      <div class="rounded-xl bg-sky-100 p-8">
        <!-- Recommendation Source -->
        <h2 class="mb-5 text-xl font-bold">
          Where should we find your next game?
        </h2>

        <div class="mb-4 flex flex-wrap gap-4">
          <button
            type="button"
            @click="gameSource = 'vault'"
            :aria-pressed="gameSource === 'vault'"
            class="rounded-lg px-5 py-3 font-semibold transition"
            :class="
              gameSource === 'vault'
                ? 'bg-pink-300 ring-2 ring-slate-500'
                : 'bg-white hover:bg-pink-100'
            "
          >
            My ConQuest Vault
          </button>

          <button
            type="button"
            @click="gameSource = 'api'"
            :aria-pressed="gameSource === 'api'"
            class="rounded-lg px-5 py-3 font-semibold transition"
            :class="
              gameSource === 'api'
                ? 'bg-pink-300 ring-2 ring-slate-500'
                : 'bg-white hover:bg-pink-100'
            "
          >
            Discover New Games
          </button>
        </div>

        <p class="mb-10">
          {{
            gameSource === 'vault'
              ? 'Find your next adventure from games already in your Vault.'
              : 'Discover games through GameBrain based on your preferences.'
          }}
        </p>
        <!-- Question 1: Platform -->
        <h2 class="mb-5 text-xl font-bold">1. What are you playing on?</h2>

        <div class="mb-10 flex flex-wrap gap-4">
          <button
            v-for="option in [
              'PC',
              'Nintendo Switch',
              'Nintendo Switch 2',
              'PlayStation',
              'Xbox',
              'Mobile',
              'Any Platform',
            ]"
            :key="option"
            type="button"
            @click="gamePlatform = option"
            :aria-pressed="gamePlatform === option"
            class="rounded-lg px-5 py-3 transition"
            :class="
              gamePlatform === option
                ? 'bg-pink-300 ring-2 ring-slate-500'
                : 'bg-white hover:bg-pink-100'
            "
          >
            {{ option }}
          </button>
        </div>
        <!-- Question 2: Energy Level -->
        <h2 class="mb-5 text-xl font-bold">2. How are you feeling today?</h2>

        <div class="mb-10 flex flex-wrap gap-4">
          <button
            v-for="option in [
              'Tired & Unwinding',
              'Focused & Curious',
              'Energetic & Competitive',
              'Surprise Me',
            ]"
            :key="option"
            type="button"
            @click="gameEnergy = option"
            :aria-pressed="gameEnergy === option"
            class="rounded-lg px-5 py-3 transition"
            :class="
              gameEnergy === option
                ? 'bg-pink-300 ring-2 ring-slate-500'
                : 'bg-white hover:bg-pink-100'
            "
          >
            {{ option }}
          </button>
        </div>
        <!-- Question 3: Game Experience -->
        <h2 class="mb-5 text-xl font-bold">
          3. What kind of experience are you looking for?
        </h2>

        <div class="mb-10 flex flex-wrap gap-4">
          <button
            v-for="option in [
              'Relaxing & Cozy',
              'Adventure & Exploration',
              'Action & Challenge',
              'Strategy & Problem Solving',
              'Story & Immersion',
              'Surprise Me',
            ]"
            :key="option"
            type="button"
            @click="gameMood = option"
            :aria-pressed="gameMood === option"
            class="rounded-lg px-5 py-3 transition"
            :class="
              gameMood === option
                ? 'bg-pink-300 ring-2 ring-slate-500'
                : 'bg-white hover:bg-pink-100'
            "
          >
            {{ option }}
          </button>
        </div>
        <!-- Question 4: Playing With Others -->
        <h2 class="mb-5 text-xl font-bold">4. Who are you playing with?</h2>

        <div class="mb-10 flex flex-wrap gap-4">
          <button
            v-for="option in [
              'Just Me',
              'With a Friend',
              'With a Group',
              'No Preference',
            ]"
            :key="option"
            type="button"
            @click="gameCompany = option"
            :aria-pressed="gameCompany === option"
            class="rounded-lg px-5 py-3 transition"
            :class="
              gameCompany === option
                ? 'bg-pink-300 ring-2 ring-slate-500'
                : 'bg-white hover:bg-pink-100'
            "
          >
            {{ option }}
          </button>
        </div>
        <!-- Question 5: Time Investment -->
        <h2 class="mb-5 text-xl font-bold">
          5. How much time do you want to invest in a game?
        </h2>

        <div class="mb-10 flex flex-wrap gap-4">
          <button
            v-for="option in [
              'Quick Experience',
              'Moderate Commitment',
              'Long-Term Adventure',
              'No Preference',
            ]"
            :key="option"
            type="button"
            @click="playTime = option"
            :aria-pressed="playTime === option"
            class="rounded-lg px-5 py-3 transition"
            :class="
              playTime === option
                ? 'bg-pink-300 ring-2 ring-slate-500'
                : 'bg-white hover:bg-pink-100'
            "
          >
            {{ option }}
          </button>
        </div>

        <button
          type="button"
          @click="findMyConQuest"
          class="rounded-lg bg-pink-300 px-8 py-4 font-semibold hover:bg-pink-400"
        >
          Find My Next ConQuest
        </button>
      </div>
    </div>
  </main>
</template>
