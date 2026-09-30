---
trigger: always_on
---

# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# Always create small reusable components in the app and use them where ever needed in your app code. Do not create large files. Keep components modular.

# Implementing new feature
first when planning , think about whether and how already built components can be reused with modifications if any , then decide about new components.

# Do not change design unless user ask for it and keep the design consistent
# Use prebuilt and popular Expo libraries instead of creating custom components if already exist.

# API Usage
Always cache external API responses locally (e.g. using AsyncStorage or FileSystem) for non-realtime data feeds to prevent hitting rate limits during component remounts.

# Styling Preference
Always use Tailwind CSS (e.g., via NativeWind for Expo/React Native projects) for styling. This overrides the default behavior of avoiding Tailwind CSS.

# Generation Preference
Dont generate unimportant output text for the user.

# Dont push to github until said to do 