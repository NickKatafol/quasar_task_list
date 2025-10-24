<script setup lang="ts">

const {componentProfileType, pageTitle} = defineProps<{
  componentProfileType: string
  pageTitle: string
}>()


</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="bg-[#003da0] w-full h-[2rem] md:h-[4rem]">
      <img src="../assets/logo.png" alt="Logo" class="h-[2rem] md:h-[4rem] aspect-[200/112] object-cover">
    </q-header>

    <q-page-container>
      <router-view v-slot="{ Component, route }">
        <Suspense>
          <component :is="Component" :key="route.fullPath" :componentProfileType :pageTitle />
          <template #fallback>
            <q-spinner-ios color="grey" class="w-16 h-16 mt-[20vw] mx-auto" />
          </template>
        </Suspense>
      </router-view>
    </q-page-container>
  </q-layout>


</template>
