<template>
  <t-config-provider>
    <router-view/> 
  </t-config-provider>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import useSystemConfigStore from "@/stores/systemConfig";

const systemConfig = useSystemConfigStore();
onMounted(systemConfig.loadConfig);
</script>

<style lang="scss" scoped></style>
