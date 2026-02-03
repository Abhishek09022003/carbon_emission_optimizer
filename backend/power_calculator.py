def estimate_power(cpu_usage, device_type="laptop"):
    """
    Estimates power consumption in watts
    """

    if device_type.lower() == "desktop":
        base_power = 200  # watts
    else:
        base_power = 70   # average laptop wattage

    power_used = (cpu_usage / 100) * base_power
    return round(power_used, 4)
