<script setup>
  import '@fontsource-variable/geist';
  import '@fontsource-variable/geist-mono';
</script>

<template>
  <Html lang="fr">
    <Link rel="icon" type="image/png" href="/favicon.png" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </Html>
</template>

<style>
  body {
    @apply bg-gray-100;
    font-family: 'Geist Variable', sans-serif;
  }

  code,
  kbd,
  pre,
  samp {
    font-family: 'Geist Mono Variable', monospace;
  }
</style>
