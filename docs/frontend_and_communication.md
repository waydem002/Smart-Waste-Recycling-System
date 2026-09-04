# Frontend and Communication

## 1. Frontend Structure

The frontend is a React/Vite application under `frontend/`.

- `src/App.jsx`: application orchestration, camera lifecycle, socket events, language, and location state.
- `src/components/`: visual panels, camera HUD, bins, chat, and voice assistant.
- `src/hooks/`: reusable frontend state logic.
- `src/services/socket.js`: Socket.IO connection to port 8001.
- `src/data/locations.js`: German state and currently supported municipality choices.

## 2. Socket.IO Events

| Direction | Event | Purpose |
| --- | --- | --- |
| Browser -> backend | `frame` | Sends a camera image, language, and location. |
| Backend -> browser | `processed_frame` | Returns an annotated camera frame. |
| Backend -> browser | `new_advice` | Returns stabilized object guidance. |
| Browser -> backend | `chat_message` | Sends text or transcribed voice input. |
| Backend -> browser | `chat_response` | Returns chat or voice guidance. |
| Browser -> backend | `reset_scan` | Clears scan state and session context. |

## 3. Language Flow

The selected language is shared by camera, chat, and voice controls. Camera requests require an explicit response-language instruction because their internal query text is generated in English. Chat requests can use the selected language or language detection.

## 4. Location Flow

The frontend sends a location object such as:

```json
{
  "state_code": "RP",
  "state_name": "Rheinland-Pfalz",
  "municipality": "Speyer"
}
```

The backend validates the state code and normalizes invalid values to Germany-wide context.

## 5. Local Development

```bash
cd frontend
npm install
npm run dev
```

The backend must be running on port 8001 for camera and chat requests to complete. The frontend can still render its offline state when the backend is unavailable.

## 6. Quality Checks

```bash
npm run lint
npm run build
```

Keep responsive behavior in mind when adding controls. The header stacks on small screens so language, location, camera, and connection controls remain usable.
