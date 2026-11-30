import type { GameApi, LocalId, Section } from "@planarally/mod-api";
import { computed, ref, type Component } from "vue";

import { isCharacterShape, isDm } from "../access";

// The sheet in a window of its own, opened from a token's right-click menu ("PF1e sheet"), next to the
// tab in the token's edit dialog. Mod API 0.7 has what it takes (`ui.modals.add`, the access system);
// on an older server there is no menu entry and the tab is the only way in.

/** The token whose sheet the window shows, or null while it is closed. */
export const openedSheet = ref<LocalId | null>(null);

/**
 * Who may open a token's sheet, as for the tab: a character's sheet whoever can edit the token (the DM
 * always can), a monster's or NPC's the DM only.
 */
export function canOpenSheet(api: GameApi, shape: LocalId): boolean {
    if (!isCharacterShape(api, shape)) return isDm(api);
    if (isDm(api)) return true;
    const access = (api.systems as Partial<GameApi["systems"]>).access;
    return typeof access?.hasAccessTo === "function" ? access.hasAccessTo(shape, "edit") : false;
}

export function openSheetWindow(api: GameApi, shape: LocalId): boolean {
    if (!canOpenSheet(api, shape)) return false;
    openedSheet.value = shape;
    return true;
}

/**
 * Adds the window and the right-click entry, on a server that has both; returns how to take them away
 * (PlanarAlly also removes them when the mod unloads).
 */
export function installSheetWindow(api: GameApi, component: Component): (() => void) | undefined {
    const ui = api.ui as Partial<GameApi["ui"]> | undefined;
    const modals = ui?.modals as Partial<GameApi["ui"]["modals"]> | undefined;
    const shapeUi = ui?.shape as Partial<GameApi["ui"]["shape"]> | undefined;
    if (typeof modals?.add !== "function" || typeof shapeUi?.registerContextMenuEntry !== "function") return undefined;

    const removeModal = modals.add({
        component,
        condition: computed(() => openedSheet.value !== null),
    });
    const removeEntry = shapeUi.registerContextMenuEntry(
        computed(
            () =>
                (shape: LocalId): Section[] =>
                    canOpenSheet(api, shape)
                        ? [{ title: "PF1e sheet", action: () => openSheetWindow(api, shape) }]
                        : [],
        ),
    );
    return () => {
        removeEntry();
        removeModal();
        openedSheet.value = null;
    };
}
