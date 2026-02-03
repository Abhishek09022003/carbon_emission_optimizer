EMISSION_FACTOR = 0.475  # kg CO2 per kWh (global average)

def calculate_carbon(power_watts, duration_hours):
    """
    Calculates carbon emission in kg
    """
    energy_kwh = (power_watts * duration_hours) / 1000
    carbon_emission = energy_kwh * EMISSION_FACTOR
    return round(carbon_emission, 6)
