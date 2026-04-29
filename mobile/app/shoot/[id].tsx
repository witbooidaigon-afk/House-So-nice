import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Switch, Text, TextInput, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useLocalSearchParams } from "expo-router";

import { ActionButton } from "@/components/ActionButton";
import { StatusBadge } from "@/components/StatusBadge";
import { getActiveBroadcastShootId, getCurrentPosition, startLocationBroadcast, stopLocationBroadcast } from "@/lib/location";
import { useShootStore } from "@/store/useShootStore";
import {
  canBroadcastLocation,
  formatDateTime,
  getActionLabel,
  type ShootRecord,
} from "@/types/domain";

type InfoRowProps = {
  label: string;
  value: string;
};

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View className="border-b border-slate-800 py-3 last:border-b-0">
      <Text className="text-xs font-semibold uppercase tracking-[1.5px] text-slate-500">{label}</Text>
      <Text className="mt-2 text-sm leading-6 text-slate-200">{value}</Text>
    </View>
  );
}

function toCoordinate(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return null;
  }

  const numeric = Number(value);

  return Number.isFinite(numeric) ? numeric : null;
}

export default function ShootDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shoot = useShootStore((state) => state.getShootById(id ?? ""));
  const { fetchShootById, updateShoot, advanceShootStatus } = useShootStore((state) => ({
    fetchShootById: state.fetchShootById,
    updateShoot: state.updateShoot,
    advanceShootStatus: state.advanceShootStatus,
  }));
  const [loading, setLoading] = useState(!shoot);
  const [stageDetail, setStageDetail] = useState(shoot?.stage_detail ?? "");
  const [savingDetail, setSavingDetail] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [sharingLocation, setSharingLocation] = useState(false);
  const [broadcastingLocation, setBroadcastingLocation] = useState(
    id ? getActiveBroadcastShootId() === id : false
  );

  const currentShoot = shoot as ShootRecord | undefined;
  const statusActionLabel = currentShoot ? getActionLabel(currentShoot.status) : null;
  const latitude = currentShoot ? toCoordinate(currentShoot.photographer_lat) : null;
  const longitude = currentShoot ? toCoordinate(currentShoot.photographer_lng) : null;
  const showBroadcastToggle = currentShoot ? canBroadcastLocation(currentShoot.status) : false;

  const locationRegion = useMemo(() => {
    if (latitude === null || longitude === null) {
      return null;
    }

    return {
      latitude,
      longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }, [latitude, longitude]);

  const loadShoot = useCallback(async () => {
    if (!id) {
      return;
    }

    if (currentShoot) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await fetchShootById(id);
    } catch (error) {
      Alert.alert("Unable to load shoot", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }, [currentShoot, fetchShootById, id]);

  useEffect(() => {
    void loadShoot();
  }, [loadShoot]);

  useEffect(() => {
    setStageDetail(currentShoot?.stage_detail ?? "");
  }, [currentShoot?.id, currentShoot?.stage_detail]);

  useEffect(() => {
    if (!currentShoot || !id) {
      return;
    }

    const activeShootId = getActiveBroadcastShootId();
    setBroadcastingLocation(activeShootId === id);

    if (!canBroadcastLocation(currentShoot.status) && activeShootId === id) {
      void (async () => {
        await stopLocationBroadcast();
        setBroadcastingLocation(false);

        try {
          await updateShoot(
            currentShoot.id,
            {
              photographer_lat: null,
              photographer_lng: null,
              location_updated_at: new Date().toISOString(),
            },
            { optimistic: true }
          );
        } catch (error) {
          Alert.alert("Unable to stop location sharing", error instanceof Error ? error.message : "Please try again.");
        }
      })();
    }
  }, [currentShoot, id, updateShoot]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950">
        <ActivityIndicator color="#38bdf8" />
      </View>
    );
  }

  if (!currentShoot) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950 px-8">
        <Text className="text-2xl font-semibold text-slate-50">Shoot not found</Text>
        <Text className="mt-3 text-center text-base leading-6 text-slate-400">
          This shoot may have been deleted or is no longer available to your account.
        </Text>
      </View>
    );
  }

  const handleSaveStageDetail = async () => {
    setSavingDetail(true);

    try {
      await updateShoot(
        currentShoot.id,
        {
          stage_detail: stageDetail.trim(),
        },
        { optimistic: true }
      );
    } catch (error) {
      Alert.alert("Unable to save note", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setSavingDetail(false);
    }
  };

  const handleStatusAdvance = async () => {
    setUpdatingStatus(true);

    try {
      await advanceShootStatus(currentShoot.id);
    } catch (error) {
      Alert.alert("Unable to update status", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleShareLocation = async () => {
    setSharingLocation(true);

    try {
      const position = await getCurrentPosition();
      await updateShoot(
        currentShoot.id,
        {
          photographer_lat: position.latitude,
          photographer_lng: position.longitude,
          location_updated_at: new Date().toISOString(),
        },
        { optimistic: true }
      );
    } catch (error) {
      Alert.alert("Unable to share location", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setSharingLocation(false);
    }
  };

  const handleBroadcastToggle = async (value: boolean) => {
    if (!showBroadcastToggle) {
      return;
    }

    try {
      if (value) {
        await handleShareLocation();
        await startLocationBroadcast(currentShoot.id, async (coords) => {
          try {
            await updateShoot(
              currentShoot.id,
              {
                photographer_lat: coords.latitude,
                photographer_lng: coords.longitude,
                location_updated_at: new Date().toISOString(),
              },
              { optimistic: true }
            );
          } catch {
            // Keep the watcher alive and let the next update try again.
          }
        });

        setBroadcastingLocation(true);
        return;
      }

      await stopLocationBroadcast();
      setBroadcastingLocation(false);

      await updateShoot(
        currentShoot.id,
        {
          photographer_lat: null,
          photographer_lng: null,
          location_updated_at: new Date().toISOString(),
        },
        { optimistic: true }
      );
    } catch (error) {
      Alert.alert("Unable to update broadcast", error instanceof Error ? error.message : "Please try again.");
    }
  };

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerStyle={{ padding: 24, paddingBottom: 120 }}>
      <Text className="text-xs font-semibold uppercase tracking-[2px] text-sky-300">Live shoot</Text>
      <Text className="mt-3 text-3xl font-semibold text-slate-50">{currentShoot.property_address}</Text>
      <Text className="mt-3 text-base leading-6 text-slate-400">
        {currentShoot.title} • {currentShoot.location_suburb || "Knysna, South Africa"}
      </Text>

      <View className="mt-6">
        <StatusBadge status={currentShoot.status} />
      </View>

      <View className="mt-8 rounded-[28px] border border-slate-800 bg-slate-900 p-5">
        <InfoRow label="Client" value={currentShoot.client_name || "No client name attached"} />
        <InfoRow label="Email" value={currentShoot.client_email || "No client email attached"} />
        <InfoRow label="Scheduled for" value={formatDateTime(currentShoot.scheduled_for)} />
        <InfoRow label="Property type" value={currentShoot.property_type || "Not specified"} />
        <InfoRow label="Timing preference" value={currentShoot.timing_preference || "Not specified"} />
      </View>

      <View className="mt-5 rounded-[28px] border border-slate-800 bg-slate-900 p-5">
        <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">Add-ons requested</Text>
        {currentShoot.add_ons && currentShoot.add_ons.length > 0 ? (
          <View className="mt-4 flex-row flex-wrap gap-2">
            {currentShoot.add_ons.map((item) => (
              <View key={item} className="rounded-full border border-slate-700 bg-slate-950 px-3 py-2">
                <Text className="text-sm text-slate-200">{item}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text className="mt-4 text-sm leading-6 text-slate-400">No add-ons are attached to this shoot.</Text>
        )}

        <Text className="mt-5 text-sm font-medium uppercase tracking-[1.5px] text-slate-500">Notes</Text>
        <Text className="mt-4 text-sm leading-6 text-slate-300">
          {currentShoot.notes || "No handover notes have been saved for this shoot yet."}
        </Text>
      </View>

      <View className="mt-5 rounded-[28px] border border-slate-800 bg-slate-900 p-5">
        <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">Stage detail</Text>
        <TextInput
          value={stageDetail}
          onChangeText={setStageDetail}
          multiline
          textAlignVertical="top"
          placeholder="Update the current stage for the website tracker"
          placeholderTextColor="#64748b"
          className="mt-4 min-h-28 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-4 text-base text-slate-50"
        />
        <View className="mt-4">
          <ActionButton
            label="Save Stage Detail"
            onPress={handleSaveStageDetail}
            loading={savingDetail}
            tone="secondary"
          />
        </View>
      </View>

      <View className="mt-5 gap-3">
        {statusActionLabel ? (
          <ActionButton
            label={statusActionLabel}
            onPress={handleStatusAdvance}
            loading={updatingStatus}
            disabled={savingDetail}
          />
        ) : null}

        <ActionButton
          label="Share My Location"
          onPress={handleShareLocation}
          loading={sharingLocation}
          tone="secondary"
        />
      </View>

      <View className="mt-5 rounded-[28px] border border-slate-800 bg-slate-900 p-5">
        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">Broadcast location</Text>
            <Text className="mt-3 text-sm leading-6 text-slate-300">
              {showBroadcastToggle
                ? "Keep sending GPS updates every 30 seconds while travelling or on site."
                : "Location broadcasting becomes available once the shoot is travelling or on site."}
            </Text>
          </View>
          <Switch
            value={broadcastingLocation}
            onValueChange={(value) => void handleBroadcastToggle(value)}
            disabled={!showBroadcastToggle}
            trackColor={{ false: "#334155", true: "#38bdf8" }}
            thumbColor={broadcastingLocation ? "#e0f2fe" : "#cbd5e1"}
          />
        </View>
        <Text className="mt-4 text-xs uppercase tracking-[1.5px] text-slate-500">
          Last update: {formatDateTime(currentShoot.location_updated_at, "No location shared yet")}
        </Text>
      </View>

      {locationRegion ? (
        <View className="mt-5 overflow-hidden rounded-[28px] border border-slate-800 bg-slate-900 p-2">
          <MapView
            style={{ height: 220, borderRadius: 22 }}
            initialRegion={locationRegion}
            region={locationRegion}
          >
            <Marker coordinate={{ latitude: locationRegion.latitude, longitude: locationRegion.longitude }} />
          </MapView>
        </View>
      ) : null}
    </ScrollView>
  );
}
