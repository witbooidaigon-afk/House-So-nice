import { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { ActionButton } from "@/components/ActionButton";
import { useShootStore } from "@/store/useShootStore";

function defaultDatePart() {
  return new Date().toISOString().slice(0, 10);
}

function defaultTimePart() {
  return new Date().toISOString().slice(11, 16);
}

function buildSchedule(datePart: string, timePart: string) {
  if (!datePart) {
    return null;
  }

  const composed = `${datePart}T${timePart || "09:00"}:00`;
  const date = new Date(composed);

  if (Number.isNaN(date.valueOf())) {
    return null;
  }

  return date.toISOString();
}

export default function NewShootScreen() {
  const router = useRouter();
  const createShoot = useShootStore((state) => state.createShoot);
  const [title, setTitle] = useState("Walk-in shoot");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [suburb, setSuburb] = useState("Knysna");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [datePart, setDatePart] = useState(defaultDatePart);
  const [timePart, setTimePart] = useState(defaultTimePart);
  const [stageDetail, setStageDetail] = useState("New shoot created from the field.");
  const [saving, setSaving] = useState(false);

  const isValid = useMemo(() => Boolean(title.trim() && propertyAddress.trim()), [propertyAddress, title]);

  const handleCreate = async () => {
    setSaving(true);

    try {
      const shoot = await createShoot({
        title: title.trim(),
        property_address: propertyAddress.trim(),
        location_suburb: suburb.trim() || null,
        client_name: clientName.trim() || null,
        client_email: clientEmail.trim() || null,
        scheduled_for: buildSchedule(datePart, timePart),
        stage_detail: stageDetail.trim() || null,
      });

      router.replace(`/shoot/${shoot.id}`);
    } catch (error) {
      Alert.alert("Unable to create shoot", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-slate-950"
    >
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 120 }}>
        <Text className="text-xs font-semibold uppercase tracking-[2px] text-sky-300">Field entry</Text>
        <Text className="mt-3 text-3xl font-semibold text-slate-50">Create a new shoot</Text>
        <Text className="mt-3 text-base leading-6 text-slate-400">
          Use this for walk-ins, urgent calls, or any shoot that did not come through the website
          booking form.
        </Text>

        <View className="mt-8 gap-4">
          <View>
            <Text className="mb-2 text-sm font-medium text-slate-300">Shoot title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Walk-in shoot"
              placeholderTextColor="#64748b"
              className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
            />
          </View>

          <View>
            <Text className="mb-2 text-sm font-medium text-slate-300">Property address</Text>
            <TextInput
              value={propertyAddress}
              onChangeText={setPropertyAddress}
              placeholder="12 Main Rd, Knysna"
              placeholderTextColor="#64748b"
              className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
            />
          </View>

          <View>
            <Text className="mb-2 text-sm font-medium text-slate-300">Suburb</Text>
            <TextInput
              value={suburb}
              onChangeText={setSuburb}
              placeholder="Leisure Isle"
              placeholderTextColor="#64748b"
              className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
            />
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="mb-2 text-sm font-medium text-slate-300">Date</Text>
              <TextInput
                value={datePart}
                onChangeText={setDatePart}
                placeholder="2026-04-24"
                placeholderTextColor="#64748b"
                className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
              />
            </View>
            <View className="flex-1">
              <Text className="mb-2 text-sm font-medium text-slate-300">Time</Text>
              <TextInput
                value={timePart}
                onChangeText={setTimePart}
                placeholder="14:00"
                placeholderTextColor="#64748b"
                className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
              />
            </View>
          </View>

          <View>
            <Text className="mb-2 text-sm font-medium text-slate-300">Client name</Text>
            <TextInput
              value={clientName}
              onChangeText={setClientName}
              placeholder="Optional"
              placeholderTextColor="#64748b"
              className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
            />
          </View>

          <View>
            <Text className="mb-2 text-sm font-medium text-slate-300">Client email</Text>
            <TextInput
              value={clientEmail}
              onChangeText={setClientEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Optional"
              placeholderTextColor="#64748b"
              className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
            />
          </View>

          <View>
            <Text className="mb-2 text-sm font-medium text-slate-300">Stage detail</Text>
            <TextInput
              value={stageDetail}
              onChangeText={setStageDetail}
              multiline
              textAlignVertical="top"
              placeholder="Initial shoot note"
              placeholderTextColor="#64748b"
              className="min-h-28 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-base text-slate-50"
            />
          </View>
        </View>

        <View className="mt-8">
          <ActionButton label="Create Shoot" onPress={handleCreate} loading={saving} disabled={!isValid} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
