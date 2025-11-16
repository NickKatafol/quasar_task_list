<script setup lang="ts">
defineProps<{
  imgPath: string
}>()


</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="flex items-center justify-between bg-[#003da0] w-full h-[2rem] md:h-[4rem] pr-20">
      <img :src="imgPath" alt="Logo" class="h-[2rem] md:h-[4rem] aspect-[200/112] object-cover">
    </q-header>

    <q-page-container>
      <router-view/>
    </q-page-container>
  </q-layout>
</template>
