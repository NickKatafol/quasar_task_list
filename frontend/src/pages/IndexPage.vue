
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useTaskStore } from 'src/stores/taskStore';

// import { ref } from 'vue';

const st = useTaskStore();
const {TaskStoreName} = storeToRefs(st);





</script>

<template>
  <q-page class="">
  
  <div class="bg-green-200">osjvdojs = {{TaskStoreName}}</div>
  <div>collection = {{st.collection}}</div>

  <q-btn label="BTN" @click="st.nameChange"></q-btn>




  </q-page>
</template>

