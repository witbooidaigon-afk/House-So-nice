import * as Location from "expo-location";

let activeSubscription: Location.LocationSubscription | null = null;
let activeShootId: string | null = null;

async function ensurePermission() {
  const currentPermission = await Location.getForegroundPermissionsAsync();

  if (currentPermission.status === "granted") {
    return true;
  }

  const requestedPermission = await Location.requestForegroundPermissionsAsync();

  return requestedPermission.status === "granted";
}

export async function getCurrentPosition() {
  const granted = await ensurePermission();

  if (!granted) {
    throw new Error("Location permission was not granted.");
  }

  const currentPosition = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: currentPosition.coords.latitude,
    longitude: currentPosition.coords.longitude,
  };
}

export async function startLocationBroadcast(
  shootId: string,
  onPosition: (coords: { latitude: number; longitude: number }) => Promise<void> | void
) {
  const granted = await ensurePermission();

  if (!granted) {
    throw new Error("Location permission was not granted.");
  }

  await stopLocationBroadcast();

  activeSubscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 30000,
      distanceInterval: 15,
    },
    (position) => {
      void onPosition({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    }
  );

  activeShootId = shootId;
}

export async function stopLocationBroadcast() {
  activeSubscription?.remove();
  activeSubscription = null;
  activeShootId = null;
}

export function getActiveBroadcastShootId() {
  return activeShootId;
}
