import {persistentAtom} from "@nanostores/persistent";

export const $viewMode = persistentAtom<"MONTHLY" | "ALL">('view-mode', "MONTHLY")

function setViewMode(mode: "MONTHLY" | "ALL") {
    $viewMode.set(mode);
}

const handleModeUpdate = (viewMode: "MONTHLY" | "ALL") => {
    const nonMonthlyButton = document.getElementById("non-monthly-switch");
    nonMonthlyButton?.addEventListener('click', () => setViewMode('ALL'))

    const monthlyButton = document.getElementById("monthly-switch");
    monthlyButton?.addEventListener('click', () => setViewMode('MONTHLY'))

    if (viewMode === "MONTHLY") {
        monthlyButton?.classList.add("active");
        nonMonthlyButton?.classList.remove("active");
        document.getElementById('non-monthly-check')?.style.setProperty('display', 'none');
        document.getElementById('monthly-check')?.style.setProperty('display', 'flex');
        document.querySelectorAll(".monthly-gallery-header").forEach(value => (value as HTMLElement).style?.setProperty("display", "block"));
    } else {
        monthlyButton?.classList.remove("active");
        nonMonthlyButton?.classList.add("active");
        document.getElementById('non-monthly-check')?.style.setProperty('display', 'flex');
        document.getElementById('monthly-check')?.style.setProperty('display', 'none');
        document.querySelectorAll(".monthly-gallery-header").forEach(value => (value as HTMLElement).style?.setProperty("display", "none"));
    }

    setTimeout(() => {
        document.getElementById('view-mode-toggle')?.style.setProperty('visibility', 'visible')
    }, 100)
    document.getElementById('gallery')?.style.setProperty('visibility', 'visible')
}

$viewMode.subscribe(viewMode => {
    handleModeUpdate(viewMode);
})
