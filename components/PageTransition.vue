<template>
  <Transition name="ge-view" :duration="{ enter: 160, leave: 0 }">
    <slot />
  </Transition>
</template>
