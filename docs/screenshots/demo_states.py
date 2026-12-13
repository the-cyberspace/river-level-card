"""Generated demo data for the README images (no real measuring station): prints Home Assistant states as JSON.

The measured series is in the attribute "history" (the card reads it with history_attribute), so the images do not
depend on the recorder of the test instance. The times are relative to now.
"""

import json
import math
import time

now = time.time()
iso = lambda t: time.strftime("%Y-%m-%dT%H:%M:%S+00:00", time.gmtime(t))

# river: rising for two days, forecast peak above the "side channels" phase in about 40 hours
hist = [
    [
        iso(now - (48 - i) * 3600),
        round(1060 + 125 * (1 - math.exp(-i / 26)) + 6 * math.sin(i / 4), 1),
    ]
    for i in range(49)
]
fc = [
    {
        "Time": iso(now + i * 3600),
        "Value": round(
            hist[-1][1] + 190 * math.sin(min(i, 80) / 80 * math.pi) - i * 0.4, 1
        ),
    }
    for i in range(0, 73, 3)
]
# lake: slowly falling, no forecast
lake = [
    [iso(now - (48 - i) * 3600), round(-12 - i * 0.2 + 1.2 * math.sin(i / 3), 1)]
    for i in range(49)
]

states = {
    "sensor.demo_river_water_level": {
        "state": str(hist[-1][1]),
        "attributes": {
            "unit_of_measurement": "cm",
            "device_class": "distance",
            "state_class": "measurement",
            "friendly_name": "Demo river water level",
            "history": hist,
        },
    },
    "sensor.demo_river_water_level_forecast": {
        "state": str(fc[1]["Value"]),
        "attributes": {
            "unit_of_measurement": "cm",
            "friendly_name": "Demo river water level forecast",
            "Forecast": fc,
        },
    },
    "sensor.demo_lake_water_level": {
        "state": str(lake[-1][1]),
        "attributes": {
            "unit_of_measurement": "cm",
            "device_class": "distance",
            "state_class": "measurement",
            "friendly_name": "Demo lake water level",
            "history": lake,
        },
    },
}
print(json.dumps(states))
