<script setup lang="ts">
// The sheet in a window of its own (window.ts), shown through PlanarAlly's modal system: it exposes
// `close` and emits `focus` / `close`, as PlanarAlly's modals do, so Escape closes it and a click brings
// it to the front. The bar at the top drags it.
import { computed, onMounted, ref } from "vue";

import CharSheet from "../CharSheet.vue";
import { api } from "../main";

import { openedSheet } from "./window";

const emit = defineEmits<(e: "close" | "focus") => void>();

function close(): void {
    openedSheet.value = null;
    emit("close");
}

defineExpose({ close });

const title = computed(() => {
    const shape = openedSheet.value;
    const name = shape === null ? undefined : api.systemsState.properties.readonly.data.get(shape)?.name;
    return name ? `PF1e sheet - ${name}` : "PF1e sheet";
});

const pos = ref({ x: 16, y: 16 });

onMounted(() => {
    pos.value = { x: Math.max(16, window.innerWidth / 2 - 340), y: Math.max(16, window.innerHeight * 0.08) };
});

function onDragStart(event: PointerEvent): void {
    if ((event.target as HTMLElement).closest("button")) return;
    const bar = event.currentTarget as HTMLElement;
    const originX = event.clientX - pos.value.x;
    const originY = event.clientY - pos.value.y;
    bar.setPointerCapture(event.pointerId);

    function onMove(move: PointerEvent): void {
        pos.value = {
            x: Math.min(Math.max(0, move.clientX - originX), window.innerWidth - 80),
            y: Math.min(Math.max(0, move.clientY - originY), window.innerHeight - 40),
        };
    }

    function onUp(up: PointerEvent): void {
        if (bar.hasPointerCapture(up.pointerId)) bar.releasePointerCapture(up.pointerId);
        bar.removeEventListener("pointermove", onMove);
        bar.removeEventListener("pointerup", onUp);
    }

    bar.addEventListener("pointermove", onMove);
    bar.addEventListener("pointerup", onUp);
}
</script>

<template>
    <div
        v-if="openedSheet !== null"
        class="pf1e-sheet-window"
        :style="{ left: `${pos.x}px`, top: `${pos.y}px` }"
        @pointerdown="emit('focus')"
    >
        <div class="pf1e-window-bar" @pointerdown="onDragStart">
            <span class="pf1e-window-title">{{ title }}</span>
            <button type="button" class="pf1e-window-close" aria-label="Close" title="Close (Esc)" @click="close">
                ✕
            </button>
        </div>
        <CharSheet :key="openedSheet" :shape="openedSheet" />
    </div>
</template>
