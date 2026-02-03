SYSTEM_PROCESSES = [
    "system",
    "system idle process",
    "registry",
    "smss.exe",
    "csrss.exe",
    "wininit.exe",
    "services.exe",
    "lsass.exe",
    "svchost.exe",
    "fontdrvhost.exe",
    "dwm.exe",
    "runtimebroker.exe",
    "explorer.exe"
]

def get_recommendations(processes, max_recommendations=5):
    recommendations = []

    for process in processes:
        name = process["name"].lower()
        cpu = process["cpu"]
        memory = process["memory"]

        # Skip critical system processes
        if name in SYSTEM_PROCESSES:
            continue

        # High CPU usage
        if cpu > 60:
            recommendations.append(
                f"'{process['name']}' is using high CPU ({cpu}%). Consider limiting usage."
            )

        # Idle but consuming memory
        elif cpu < 3 and memory > 1:
            recommendations.append(
                f"Close '{process['name']}' (Idle and consuming memory)"
            )

        if len(recommendations) >= max_recommendations:
            break

    if not recommendations:
        recommendations.append("System is running efficiently 👍")

    return recommendations
