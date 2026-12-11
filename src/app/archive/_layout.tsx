import { Stack } from 'expo-router';

export default function ArchiveLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="images" />
      <Stack.Screen name="videos" />
      <Stack.Screen
        name="map"
        options={{
          animation: 'none',
          contentStyle: { backgroundColor: '#14120e' },
        }}
      />
    </Stack>
  );
}
