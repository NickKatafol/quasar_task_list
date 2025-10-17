<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useTaskStore } from 'src/stores/taskStore';
import { ref } from 'vue';

// import { ref } from 'vue';

const st = useTaskStore();
const { TaskStoreName } = storeToRefs(st);

const dd = ref('')



</script>

<template>
  <q-page class="">

    <div class="bg-green-200">osjvdojs = {{ TaskStoreName }}</div>
    <div>collection = {{ st.collection }}</div>

    <hr>
    <div class="flex">
      <div class="border w-1/4">5</div>
      <div class="border bg-green-200">5</div>
      <div class="border ">5</div>
    </div>



    <q-btn label="BTN" @click="st.nameChange"></q-btn>
    <input type="file">
    <q-btn class="q-mt-xl" color="white" text-color="blue" unelevated to="/" label="Go Home" no-caps />

    <q-spinner-ios color="green" />


    <div>failed ==== {{ $t("failed") }}</div>

    <div class="my">
      <div class="my_2">SCSS ==== {{ dd }}</div>

    </div>


  </q-page>
</template>


<style lang="scss">
.my {
  &_2 {
    color: $red;
    font-size: rem(20);

  }
}


input[type="file"]::file-selector-button {
  visibility: hidden;
  background-color: #4CAF50;
  /* Green background */
  color: white;
  /* White text color */
  padding: 10px 20px;
  /* Padding inside the button */
  border: none;
  /* Remove default border */
  border-radius: 5px;
  /* Rounded corners */
  cursor: pointer;
  /* Change cursor on hover */
  font-size: 16px;
  /* Font size */
  transition: background-color 0.3s ease;
  /* Smooth transition on hover */
}

/* Style the button on hover */
input[type="file"]::file-selector-button:hover {
  background-color: #45a049;
  /* Darker green on hover */
}

/* You can also style the entire input element if needed, 
   but ::file-selector-button specifically targets the button. */
/*
input[type="file"] {
  border: 1px solid #ccc;
  padding: 5px;
  border-radius: 3px;
}
*/
</style>