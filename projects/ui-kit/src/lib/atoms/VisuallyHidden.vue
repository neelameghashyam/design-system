<template>
  <span class="cu-visually-hidden"><slot /></span>
</template>

<style lang="scss">
.cu-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  border: 0;
  white-space: nowrap;
}
</style>
