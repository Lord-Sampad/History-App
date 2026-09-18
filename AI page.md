**Objective:** Build a feature-rich, history-specific AI chat interface for the Archive page. This is not a generic chatbot; it is an interactive historian. All styling must be handled entirely by Stitch. The page must integrate Gemini for structured knowledge, the Met Museum API for artifacts, and seamlessly route to our existing `WikiReader` screen.

Please architect and build this feature according to the following phases and execution plans:

## Phase 1: Chat Interface & State Architecture
**Plan: Build the foundational chat UI and message state management.**
*   **State Management:** Implement a robust state store (e.g., Zustand or React Context) to hold an array of message objects (`{ id, role, type, content }`).
*   **Message List:** Use a performant `FlatList` to render the conversation thread. Auto-scroll to the bottom when new messages arrive.
*   **Input Area:** Build a fixed bottom input bar with a text field, an attachment icon (for future camera/image Q&A), and a submit button.
*   **Typing Indicators:** Implement a sleek skeleton loader or pulsating dot animation for the AI's "thinking" state.

## Phase 2: The Empty State
*   **UI Implementation:** Render a horizontal carousel or a stylized vertical list of 3-5 historical events.
*   **Action:** Tapping an event in this feed pre-fills the chat input with a prompt (e.g., *"Tell me more about [Event]"*).

## Phase 3: Gemini Integration & Structured JSON Parsing
**Plan: Configure Gemini to act as a structured historical agent, not a generic text generator.**
*   **System Prompt:** Configure the Gemini API call to act as an expert historian. Instruct it to return responses strictly as a JSON object, not plain text.
*   **Schema Requirement:** The JSON response must match this schema:
    *   `answer_text`: The main historical explanation (formatted in Markdown).
    *   `wiki_references`: An array of 1-3 strings representing exact Wikipedia article titles related to the answer.
    *   `action_chips`: An array of 2 follow-up prompts (e.g., "View alternate perspective", "What happened next?").
    *   `era_keyword`: A single search term representing the era or culture (e.g., "Roman Empire", "Edo Japan").

## Phase 4: Wiki Ecosystem Synergy & Rich Rendering
**Plan: Render the JSON payload natively and connect it to the app's Wikipedia reader.**
*   **Markdown Text:** Render the `answer_text`
*   **Source Cards:** Render the `wiki_references` array as small, stylized "Source" pill buttons below the text. Tapping one must trigger our existing global routing helper: `openWikiArticle(title)`.
*   **Follow-Up Chips:** Render the `action_chips` as horizontal scrollable buttons at the very bottom of the AI's message. Tapping a chip submits that exact string as the user's next message.

## Phase 5: The Artifact Vault (Met Museum API)
**Plan: Inject authentic historical visual artifacts into the chat thread.**
*   **Trigger:** Whenever Gemini returns an `era_keyword` in its JSON payload, trigger a background fetch to The Metropolitan Museum of Art API: `https://collectionapi.metmuseum.org/public/collection/v1/search?q={era_keyword}&hasImages=true`.
*   **Fetch Details:** Grab the `objectID` of the first result and fetch its details at `/public/collection/v1/objects/{objectID}`.
*   **UI Implementation:** Inject a custom message type into the chat UI: an "Artifact Card". This card displays the Met's `primaryImageSmall` URL, the `title`, and the `objectDate`. This turns the text-based chat into a visual museum experience.

## Stitch Instructions

Get the images and code for the following Stitch project's screens:

## Project
Title: Cinematic Dark Mobile App
ID: 3283404247501651626

## Screens:
1. AI Historian - Archive Initial Empty State
    ID: 32cc0c253d114918b7c22c183562b3dc

2. AI Historian - Research Assistant
    ID: 55d8b5c71a4c43289a8541682b381d4e
