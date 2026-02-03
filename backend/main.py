import json
import os
from datetime import datetime

from process_monitor import get_running_processes
from power_calculator import estimate_power
from carbon_calculator import calculate_carbon
from optimizer import get_recommendations

# ✅ Correct, safe path handling
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")
DATA_FILE = os.path.join(DATA_DIR, "system_data.json")

def run_system_monitor(device_type="laptop"):
    # Ensure data directory exists
    os.makedirs(DATA_DIR, exist_ok=True)

    processes = get_running_processes()

    total_power = 0
    total_carbon = 0

    duration_hours = 1 / 60  # 1 minute estimation

    for process in processes:
        power = estimate_power(process["cpu"], device_type)
        carbon = calculate_carbon(power, duration_hours)

        total_power += power
        total_carbon += carbon

    output = {
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "device_type": device_type,
        "total_processes": len(processes),
        "estimated_power_watts": round(total_power, 4),
        "carbon_emission_kg": round(total_carbon, 6),
        "recommendations": get_recommendations(processes)
    }

    with open(DATA_FILE, "w") as file:
        json.dump(output, file, indent=4)

    print("System monitoring data updated successfully.")

if __name__ == "__main__":
    run_system_monitor("laptop")
