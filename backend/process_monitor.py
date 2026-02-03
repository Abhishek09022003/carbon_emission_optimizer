import psutil
import time

def get_running_processes():
    """
    Fetches all running processes with CPU and memory usage
    """
    processes = []

    for proc in psutil.process_iter(['pid', 'name', 'cpu_percent', 'memory_percent']):
        try:
            process_info = {
                "pid": proc.info['pid'],
                "name": proc.info['name'],
                "cpu": proc.cpu_percent(interval=0.1),
                "memory": round(proc.info['memory_percent'], 2)
            }
            processes.append(process_info)
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue

    return processes
