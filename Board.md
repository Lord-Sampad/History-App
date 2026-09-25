**System Role:** You are an expert React Native and Expo developer specializing in highly performant, lightweight mobile interfaces. 

**Task:** Build a "History Presentation Creator" screen. This is a dynamic, block-based editor similar to Notion, optimized for mobile, that features a seamless transition into a clean, read-only "Article Mode" once completed. Do not use heavy UI libraries; rely on native `StyleSheet` and `@expo/vector-icons`.

**Core Data Structure (Zustand):**
Create a global store managing:
1. `isCompleted`: A boolean defaulting to `false`.
2. `blocks`: An array of block objects. Each block requires an `id`, `type`, and `content` (an object specific to the type).
3. Actions: `addBlock`, `removeBlock`, `updateBlock`, and `lockPresentation` (sets `isCompleted` to `true`).

Block Types: `cover`, `heading`, `sub-heading`, `divider`, `image`, `card`, `year-slot`, `wiki-link`, `paragraph`.

**Architecture & Conditional Rendering (View vs. Edit):**
Implement a "View vs. Edit" architecture. Pass the `isCompleted` state to all components. 
- **Edit Mode (`isCompleted: false`):** Show input fields, borders, background colors, "Trash" icons for deletion, and the "Add Block" FAB. Include a "Publish / Lock Presentation" button at the top header or bottom of the list.
- **Article Mode (`isCompleted: true`):** Hide all buttons (Trash, Add Block, Publish, AI). Remove input borders and backgrounds. Swap all `TextInput` components for standard `<Text>` components formatted for high readability (like a Medium or Wikipedia article). 

**UI/UX Flow & Block Specifications:**

1. **The Canvas (Fixed Top Elements):**
   - **Edit:** Show a Cover Image upload placeholder (using `expo-image-picker`) and a Main Presentation Heading `TextInput`.
   - **View:** Render the selected image cleanly. Swap the heading input for a bold, styled `<Text>` component. Hide the upload button if no image was selected.

2. **The "Add More" Button (Edit Mode Only):**
   - A floating action button (FAB) or bottom button labeled "Add Block".
   - Opens a Bottom Sheet or Modal with a grid of icons to add: Heading, Sub-heading, Paragraph, Divider, Image, Card, Year Slot, and Wiki Link.

3. **Block Renderers (Dynamic List):**
   Render blocks sequentially using a `ScrollView` or `FlatList`. Build a `BlockRenderer` component that uses a `switch` statement on `block.type`.
   
   - **Paragraph Block:** 
     - *Edit:* Multiline `TextInput`. Include a "✨ AI" button next to it that prompts for a topic and simulates a Google Gemini API call (mock this with a `setTimeout` returning historical placeholder text).
     - *View:* Standard `<Text>` with increased `lineHeight` (e.g., 24) and proper padding for comfortable reading.
   - **Image Block:** 
     - *Edit:* Buttons to paste a URL or open local storage (`expo-image-picker`).
     - *View:* Full-width image with a small caption text below it. Hide inputs.
   - **Card Block:** 
     - *Edit:* Options to choose style: "Text Only", "Image + Text", or "With Sub-parts" (nested bullet points). Includes input borders.
     - *View:* Clean card with a subtle shadow or background. Render sub-parts as a clean bulleted list (`<Text>• {item}</Text>`).
   - **Year Slot Block:** 
     - *Edit:* Dual-input row for "Year From" and "Year To", or a single "Year" input.
     - *View:* A polished, centered timeline badge (e.g., a pill-shaped container with bold text like **1914 - 1918**).
   - **Wiki Link Block:** 
     - *Edit:* Input to type a reference page title.
     - *View:* A clickable, highlighted text string (e.g., blue and underlined) resembling a hyperlink.
   - **Divider Block:** A horizontal line separating eras or sections (visible in both modes).

**Code Structure constraints:**
- Write the Zustand store first.
- Keep the code modular but provide it in a single continuous output if necessary for the IDE. 
- Use modern React hooks and functional components.
- Ensure the transition from Edit to View mode is instant and seamless via conditional rendering without requiring a navigation event to a new screen.