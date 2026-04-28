#!/bin/bash

# Extract map and bookings paths from CLI arguments
MAP_PATH="map.ascii"
BOOKINGS_PATH="bookings.json"

for i in "${!@}"; do
  if [[ "${!i}" == "--map" ]]; then
    ((i++))
    MAP_PATH="${!i}"
  elif [[ "${!i}" == "--bookings" ]]; then
    ((i++))
    BOOKINGS_PATH="${!i}"
  fi
done

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  npm install
fi

# Run server with CLI arguments
npm start -- --map "$MAP_PATH" --bookings "$BOOKINGS_PATH"
