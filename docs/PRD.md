# Product Requirements Document (PRD)

## 1. Product Vision & Philosophy

**The Nocturne Archives** (History App) is an immersive, museum-grade historical discovery engine and cognitive companion designed for mobile (iOS & Android) and web platforms. 

Traditional history platforms are often sterile encyclopedias or chaotic social feeds. The Nocturne Archives re-imagines historical exploration as a tactile, cinematic journey through time—blending peer-accredited chronological archives, curated museum artifacts, and an intelligent AI Archivist capable of deep contextual dialogue.

Every design choice, animation, and interaction reflects a "Dark Academia" aesthetic: quiet elegance, deep OLED blacks, burnished gold accents, and museum-curator precision.

---

## 2. Target Audience

1. **History Buffs & Lifelong Learners**: Individuals who read Wikipedia rabbit holes, listen to historical podcasts, and crave daily historical context.
2. **Students & Academics**: Learners seeking verified, peer-accredited historical summaries, cross-referenced Wikipedia citations, and artifact contextualization.
3. **Museum Enthusiasts & Culturists**: Users who appreciate material history, historical relics, archival photography, and curated exhibits.
4. **Casual Intellects**: Curious minds seeking daily intellectual enrichment through concise "On This Day" chronologies and interactive inquiry.

---

## 3. Core Objectives & Success Metrics

### Core Objectives
* **Deliver Curated Chronology**: Offer instant access to global events, notable births, and deaths for any day of the year, segmented by historical eras (Ancient, Medieval, Modern).
* **Conversational Historical Intelligence**: Provide an AI companion ("Nocturne Archivist") that synthesizes complex events into peer-accredited narratives with structured Wikipedia citations and museum artifact pairings.
* **Distraction-Free Deep Reading**: Enable seamless in-app reading of historical Wikipedia entries with quick navigation, image galleries, and zero extraneous web clutter.
* **Curated Material Culture**: Bridge historical text with physical artifacts via direct integration with the Metropolitan Museum of Art Open Collection and visual archives.
* **Offline-First Reliability**: Cache non-realtime historical feeds locally to guarantee zero latency on repeat views and eliminate rate limit penalties.

### Key Performance Indicators (KPIs)
* **Daily Active Engagement**: Frequency of daily opens for "On This Day" reviews.
* **AI Query Depth**: Average turns per conversation session with the AI Archivist (target: > 3 turns).
* **Reading Completion**: Engagement depth on Wikipedia article viewer screens.
* **Curator Retention**: Number of saved historical events, artifacts, and bookmarks per user.

---

## 4. MVP Feature Scope

### Feature Module 1: "On This Day" Chronology Engine
* **Daily Feed**: Automatic detection of today's date with automated retrieval of historical events, notable births, and notable deaths.
* **Era Segmentation**: Automated chronological bucketing into:
  * **Ancient Era**: Prior to 476 CE (Fall of the Western Roman Empire).
  * **Medieval Era**: 476 CE to 1500 CE (Fall of Constantinople & Dawn of the Renaissance).
  * **Modern Era**: Post-1500 CE to Contemporary History.
* **Temporal Navigation**: Quick-filter pill chips to jump to eras, plus an interactive calendar modal to inspect historical events for any day of the year.
* **Card Previews**: Rich cards featuring year badges, high-resolution Wikimedia imagery, and contextual article snippets.

### Feature Module 2: The Nocturne AI Archivist (Conversational AI)
* **Google Gemini 2.5 Flash Engine**: Structured JSON-driven responses via `@google/genai` with automatic fallback to OpenRouter.
* **Strict JSON Response Schema**:
  * `answer_text`: Markdown-formatted historical analysis.
  * `wiki_references`: 1–3 exact Wikipedia article titles for immediate deep diving.
  * `action_chips`: Exactly 2 intelligent follow-up exploration prompts.
  * `era_keyword`: Targeted culture or era term to dynamically fetch related museum artifacts.
* **Persona & Depth Customization**: User-selectable parameters for response depth (`tldr`, `standard`, `eli5`, `deep_dive`) and tone (`neutral`, `academic`, `storyteller`).
* **Session Management**: Multi-session persistence, session pinning, message collapsing, and message bookmarking.

### Feature Module 3: Archival Wikipedia Deep Reader
* **Native Article View**: Clean, ad-free rendering of Wikipedia mobile sections with native typography.
* **Contextual Referencing**: Long-press or tap to reference historical text directly into the AI Archivist input field.
* **Image Viewer**: High-resolution image zoom and inspection modal for archival photography and illustrations.
* **Reading Cache**: In-memory caching for up to 20 recently viewed articles, with local persistent history of the last 25 visited topics.

### Feature Module 4: Visual & Artifact Archives
* **Met Museum Collection Integration**: Dynamic fetching of authentic museum artifacts based on conversation context or era search.
* **Google Image Archival Search**: Supplemental historical image discovery for obscure events and figures.
* **Artifact Detail Inspector**: High-res artifact imagery, medium, department, culture, and creation dates.

### Feature Module 5: Exhibits & Saved Curations
* **Bookmarked Events & Births/Deaths**: Instant access to favored historical moments.
* **Saved Chat Excerpts**: Library of individual AI-synthesized responses with preserved museum artifacts.
* **Curated Exhibits (Roadmap MVP+)**: Thematic collections (e.g., "The Silk Road", "Byzantine Art", "The Space Age").

---

## 5. Critical User Stories

### Story 1: Daily Historical Discovery
> **As a** history enthusiast,  
> **I want to** open the app each morning and browse what happened on today's date categorized by Ancient, Medieval, and Modern eras,  
> **So that** I gain perspective on global milestones that occurred centuries ago on this exact calendar day.

### Story 2: In-Depth Inquiry with AI Archivist
> **As a** student or curious reader,  
> **I want to** ask the AI Archivist why the Western Roman Empire collapsed and receive a concise academic synthesis paired with an authentic Roman artifact and follow-up suggestions,  
> **So that** I can explore history interactively without encountering confusing academic jargon or unverified web claims.

### Story 3: Context-Aware In-App Reading
> **As a** researcher,  
> **I want to** tap any historical event card to read the full Wikipedia article natively inside the app without external browser redirects,  
> **So that** I can highlight and send excerpts directly to the AI for clarification.

### Story 4: Offline Re-reading & Artifact Saving
> **As a** traveler with intermittent internet connectivity,  
> **I want to** review previously loaded "On This Day" dates and review my saved artifacts and bookmarked notes offline,  
> **So that** I can continue reading my curated historical archives anywhere.

---

## 6. Non-Functional & Regulatory Requirements

* **Performance**: "On This Day" screen must render instantly from local cache; network re-fetches must not block UI interaction.
* **Resilience**: Dual-engine LLM pipeline—if the primary Google GenAI key fails or rate-limits, transparently failover to OpenRouter.
* **Modularity**: Small, single-purpose reusable UI components (< 150 lines where possible). No monolithic screens.
* **Offline-First**: All non-realtime API queries (Wikimedia, Met Museum) must write to persistent local storage (`AsyncStorage`) prior to screen presentation.
