/* =====================================================
   GLOBAL STATE
===================================================== */

let carbonChart, powerChart;
let labels = [];
let carbonData = [];
let powerData = [];

/* Local storage keys */
const DAILY_CARBON_KEY = "daily_carbon";
const DAILY_DATE_KEY = "daily_date";
const THEME_KEY = "ui_theme";

/* Carbon calculation constants */
const INTERVAL_SECONDS = 10;              // refresh interval
const EMISSION_FACTOR = 0.475;            // kg CO2 per kWh (global avg)

/* =====================================================
   UTILITY FUNCTIONS
===================================================== */

function format(num, decimals = 3) {
    return Number(num).toFixed(decimals);
}

function todayString() {
    return new Date().toISOString().split("T")[0];
}

/* =====================================================
   THEME TOGGLE LOGIC
===================================================== */

function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "light") {
        document.body.classList.remove("dark");
        document.body.classList.add("light");
    } else {
        document.body.classList.remove("light");
        document.body.classList.add("dark");
    }
}

function toggleTheme() {
    if (document.body.classList.contains("dark")) {
        document.body.classList.replace("dark", "light");
        localStorage.setItem(THEME_KEY, "light");
    } else {
        document.body.classList.replace("light", "dark");
        localStorage.setItem(THEME_KEY, "dark");
    }
}

/* =====================================================
   ECO SCORE LOGIC
===================================================== */

function calculateEcoScore(carbon) {
    if (carbon < 0.002) return { score: 90, label: "Excellent 🌱" };
    if (carbon < 0.004) return { score: 70, label: "Good 👍" };
    if (carbon < 0.006) return { score: 50, label: "Moderate ⚠️" };
    return { score: 30, label: "High Impact 🚨" };
}

/* =====================================================
   DAILY CARBON ACCUMULATION (FIXED)
===================================================== */

function updateDailyCarbon(powerWatts) {
    const today = todayString();
    const savedDate = localStorage.getItem(DAILY_DATE_KEY);
    let total = parseFloat(localStorage.getItem(DAILY_CARBON_KEY)) || 0;

    if (savedDate !== today) {
        total = 0;
        localStorage.setItem(DAILY_DATE_KEY, today);
    }

    /* Correct physics-based calculation */
    const powerKW = powerWatts / 1000;
    const intervalHours = INTERVAL_SECONDS / 3600;
    const incrementalCarbon =
        powerKW * intervalHours * EMISSION_FACTOR;

    total += incrementalCarbon;

    localStorage.setItem(DAILY_CARBON_KEY, total);
    document.getElementById("dailyCarbon").textContent = format(total);
}

/* =====================================================
   OPTIMIZATION COMPARISON
===================================================== */

function calculateOptimization(carbon) {
    const reductionFactor = 0.25; // 25% estimated saving
    const optimized = carbon * (1 - reductionFactor);
    const savedPercent = reductionFactor * 100;

    document.getElementById("beforeCarbon").textContent =
        format(carbon) + " kg";

    document.getElementById("afterCarbon").textContent =
        format(optimized) + " kg";

    document.getElementById("carbonSaved").textContent =
        savedPercent + " %";
}

/* =====================================================
   RECOMMENDATION SEVERITY
===================================================== */

function getSeverity(text) {
    const lower = text.toLowerCase();
    if (lower.includes("high cpu")) return "high";
    if (lower.includes("idle")) return "medium";
    return "low";
}

/* =====================================================
   CHART HANDLING
===================================================== */

function updateCharts(data) {
    const time = new Date().toLocaleTimeString();

    labels.push(time);
    carbonData.push(data.carbon_emission_kg);
    powerData.push(data.estimated_power_watts);

    if (labels.length > 12) {
        labels.shift();
        carbonData.shift();
        powerData.shift();
    }

    if (!carbonChart) {
        carbonChart = new Chart(
            document.getElementById("carbonChart"),
            {
                type: "line",
                data: {
                    labels,
                    datasets: [{
                        label: "Carbon Emission (kg)",
                        data: carbonData,
                        borderColor: "#22c55e",
                        backgroundColor: "rgba(34,197,94,0.25)",
                        fill: true,
                        tension: 0.4
                    }]
                }
            }
        );

        powerChart = new Chart(
            document.getElementById("powerChart"),
            {
                type: "bar",
                data: {
                    labels,
                    datasets: [{
                        label: "Power Usage (W)",
                        data: powerData,
                        backgroundColor: "#34d399"
                    }]
                }
            }
        );
    } else {
        carbonChart.update();
        powerChart.update();
    }
}

/* =====================================================
   MAIN DATA LOADER
===================================================== */

function loadData() {
    fetch("../data/system_data.json")
        .then(res => res.json())
        .then(data => {

            document.getElementById("processCount").textContent =
                data.total_processes;

            document.getElementById("powerUsage").textContent =
                data.estimated_power_watts + " W";

            document.getElementById("carbonEmission").textContent =
                data.carbon_emission_kg + " kg";

            const eco = calculateEcoScore(data.carbon_emission_kg);
            document.getElementById("ecoScore").textContent = eco.score;
            document.getElementById("ecoLabel").textContent = eco.label;

            /* FIXED accumulation */
            updateDailyCarbon(data.estimated_power_watts);

            calculateOptimization(data.carbon_emission_kg);

            const container = document.getElementById("recommendations");
            container.innerHTML = "";

            data.recommendations.forEach(rec => {
                const div = document.createElement("div");
                div.className = "reco " + getSeverity(rec);
                div.textContent = rec;
                container.appendChild(div);
            });

            updateCharts(data);
        })
        .catch(err => console.error("Data load error:", err));
}

/* =====================================================
   EXPORT PDF
===================================================== */

function exportPDF() {
    window.print();
}

/* =====================================================
   EVENT LISTENERS
===================================================== */

document
    .getElementById("themeToggle")
    .addEventListener("click", toggleTheme);

document
    .getElementById("exportPdf")
    .addEventListener("click", exportPDF);

/* =====================================================
   INITIALIZATION
===================================================== */

loadTheme();
loadData();
setInterval(loadData, INTERVAL_SECONDS * 1000);
