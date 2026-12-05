import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useRecommendationStore = defineStore('recommendation', () => {
  const matchingGames = ref([])
  const recommendedGame = ref(null)
  const currentGameIndex = ref(0)

  const platformMap = {
    PC: ['pc', 'windows'],
    'Nintendo Switch': ['nintendo_switch'],
    'Nintendo Switch 2': ['nintendo_switch-2'],
    PlayStation: ['playstation', 'playstation_4', 'playstation_5'],
    Xbox: ['xbox', 'xbox_one', 'xbox_series_xs'],
    Mobile: ['mobile_platform', 'android', 'ios', 'phone', 'tablet', 'ipad'],
  }

  function matchesPlatform(game, selectedPlatform) {
    if (selectedPlatform === 'Any Platform') {
      return true
    }

    const acceptedPlatforms = platformMap[selectedPlatform] || []
    const gamePlatforms = game.platforms || []

    return gamePlatforms.some((platform) =>
      acceptedPlatforms.includes(platform),
    )
  }

  const energyMap = {
    'Tired & Unwinding': {
      level: 'low',
      keywords: [
        'casual',
        'simulation',
        'farming',
        'cozy',
        'relaxing',
        'management',
      ],
    },

    'Focused & Curious': {
      level: 'medium',
      keywords: [
        'puzzle',
        'strategy',
        'adventure',
        'role_playing',
        'exploration',
        'mystery',
      ],
    },

    'Energetic & Competitive': {
      level: 'high',
      keywords: [
        'action',
        'shooter',
        'fighting',
        'racing',
        'sports',
        'competitive',
        'battle_royale',
      ],
    },
  }

  function getEnergyScore(game, selectedEnergy) {
    if (selectedEnergy === 'Surprise Me') return 0

    const preference = energyMap[selectedEnergy]

    if (!preference) return 0

    // Prioritize manually selected energy levels
    if (game.energyLevel) {
      return game.energyLevel === preference.level ? 20 : 0
    }

    // Estimate energy level using game metadata
    const keywords = [
      ...(game.genres || []),
      ...(game.tags || []),
      game.genre || '',
    ].map((value) =>
      value
        .toLowerCase()
        .trim()
        .replace(/[\s-]+/g, '_'),
    )

    const matches = preference.keywords.some((keyword) =>
      keywords.includes(keyword),
    )

    return matches ? 20 : 0
  }

  const experienceMap = {
    'Relaxing & Cozy': [
      'casual',
      'simulation',
      'farming',
      'cozy',
      'relaxing',
      'life_simulation',
    ],

    'Adventure & Exploration': [
      'adventure',
      'open_world',
      'exploration',
      'sandbox',
      'survival',
    ],

    'Action & Challenge': [
      'action',
      'shooter',
      'fighting',
      'platformer',
      'soulslike',
      'roguelike',
    ],

    'Strategy & Problem Solving': [
      'strategy',
      'puzzle',
      'management',
      'tactical',
      'turn_based',
    ],

    'Story & Immersion': [
      'role_playing',
      'story_rich',
      'narrative',
      'visual_novel',
      'fantasy',
      'interactive_fiction',
    ],
  }

  function getExperienceScore(game, selectedMood) {
    if (selectedMood === 'Surprise Me') return 0

    const preference = experienceMap[selectedMood]

    if (!preference) return 0

    // Prioritize manually selected experiences
    if (game.experiences?.length) {
      return game.experiences.includes(selectedMood) ? 30 : 0
    }

    // Evaluate game metadata
    const keywords = [
      ...(game.genres || []),
      ...(game.tags || []),
      ...(game.themes || []),
      game.genre || '',
    ].map((value) =>
      value
        .toLowerCase()
        .trim()
        .replace(/[\s-]+/g, '_'),
    )

    const matches = preference.some((keyword) => keywords.includes(keyword))

    return matches ? 30 : 0
  }

  const companyMap = {
    'Just Me': ['single_player'],

    'With a Friend': [
      'two_players',
      'co_op',
      'online_co_op',
      'local_co_op',
      'local_multiplayer',
      'multiplayer',
      'splitscreen',
    ],

    'With a Group': ['multiplayer', 'local_multiplayer'],
  }

  function matchesCompany(game, selectedCompany) {
    if (selectedCompany === 'No Preference') {
      return true
    }

    const acceptedModes = companyMap[selectedCompany] || []
    const gameModes = game.playModes || []

    return gameModes.some((mode) => acceptedModes.includes(mode))
  }

  const timeMap = {
    'Quick Experience': ['casual', 'puzzle', 'arcade', 'fighting'],

    'Moderate Commitment': [
      'action',
      'adventure',
      'platformer',
      'shooter',
      'horror',
    ],

    'Long-Term Adventure': [
      'role_playing',
      'simulation',
      'sandbox',
      'strategy',
      'management',
      'open_world',
    ],
  }

  function getTimeScore(game, selectedTime) {
    if (selectedTime === 'No Preference') return 0

    let score = 0

    const playtime = game.playtime

    // Evaluate known playtime
    if (
      typeof playtime === 'number' &&
      Number.isFinite(playtime) &&
      playtime > 0
    ) {
      if (selectedTime === 'Quick Experience' && playtime <= 10) {
        score += 20
      }

      if (
        selectedTime === 'Moderate Commitment' &&
        playtime > 10 &&
        playtime <= 40
      ) {
        score += 20
      }

      if (selectedTime === 'Long-Term Adventure' && playtime > 40) {
        score += 20
      }
    }

    // Evaluate genre as a secondary indicator
    const genres = [...(game.genres || []), game.genre || ''].map((value) =>
      value
        .toLowerCase()
        .trim()
        .replace(/[\s-]+/g, '_'),
    )

    const preferredGenres = timeMap[selectedTime] || []

    if (preferredGenres.some((genre) => genres.includes(genre))) {
      score += 10
    }

    return score
  }

  function rankGames(games, preferences) {
    const rankedGames = games
      .filter((game) => game.status !== 'Completed')
      .filter((game) => matchesPlatform(game, preferences.platform))
      .filter((game) => matchesCompany(game, preferences.company))
      .map((game) => {
        const energyScore = getEnergyScore(game, preferences.energy)

        const experienceScore = getExperienceScore(game, preferences.mood)

        const timeScore = getTimeScore(game, preferences.time)

        return {
          ...game,
          matchScore: energyScore + experienceScore + timeScore,
          energyScore,
          experienceScore,
          timeScore,
        }
      })
      .sort((a, b) => b.matchScore - a.matchScore)

    return rankedGames
  }

  function selectRecommendations(games, preferences) {
    const rankedGames = rankGames(games, preferences)

    const hasScoringPreferences =
      preferences.energy !== 'Surprise Me' ||
      preferences.mood !== 'Surprise Me' ||
      preferences.time !== 'No Preference'

    const eligibleGames = hasScoringPreferences
      ? rankedGames.filter((game) => game.matchScore > 0)
      : rankedGames

    matchingGames.value = eligibleGames
    currentGameIndex.value = 0
    recommendedGame.value = eligibleGames[0] || null

    const surpriseMe =
      preferences.energy === 'Surprise Me' || preferences.mood === 'Surprise Me'

    // Randomly select one of the highest-scoring games
    if (surpriseMe && eligibleGames.length > 0) {
      const highestScore = eligibleGames[0].matchScore

      const topGames = eligibleGames.filter(
        (game) => game.matchScore === highestScore,
      )

      const randomIndex = Math.floor(Math.random() * topGames.length)

      recommendedGame.value = topGames[randomIndex]

      currentGameIndex.value = randomIndex
    }
  }

  function tryAnotherGame() {
    if (matchingGames.value.length <= 1) return

    currentGameIndex.value =
      (currentGameIndex.value + 1) % matchingGames.value.length

    recommendedGame.value = matchingGames.value[currentGameIndex.value]
  }

  return {
    matchingGames,
    recommendedGame,
    currentGameIndex,
    matchesPlatform,
    getEnergyScore,
    getExperienceScore,
    matchesCompany,
    getTimeScore,
    rankGames,
    selectRecommendations,
    tryAnotherGame,
  }
})
