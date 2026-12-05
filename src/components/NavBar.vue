<template>
  <header class="bg-sky-200 px-6 py-5">
    <nav
      class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4"
    >
      <!-- Game ConQuest Logo -->
      <RouterLink to="/" class="text-2xl font-black text-slate-600 italic">
        Game
        <span class="border-b-4 border-pink-400 text-purple-600">
          ConQuest
        </span>
      </RouterLink>

      <!-- Navigation Links -->
      <div class="flex flex-wrap gap-5 text-sm font-semibold text-slate-600">
        <RouterLink
          to="/"
          class="border-b-2 border-transparent pb-1 transition hover:text-purple-600"
          exact-active-class="!border-pink-500"
        >
          Home
        </RouterLink>

        <RouterLink
          to="/vault"
          class="border-b-2 border-transparent pb-1 transition hover:text-purple-600"
          exact-active-class="!border-pink-500"
        >
          My ConQuest Vault
        </RouterLink>

        <RouterLink
          to="/find"
          class="border-b-2 border-transparent pb-1 transition hover:text-purple-600"
          exact-active-class="!border-pink-500"
        >
          Find My ConQuest
        </RouterLink>

        <RouterLink
          to="/stats"
          class="border-b-2 border-transparent pb-1 transition hover:text-purple-600"
          exact-active-class="!border-pink-500"
        >
          ConQuest Stats
        </RouterLink>
      </div>
    </nav>
  </header>
</template>
