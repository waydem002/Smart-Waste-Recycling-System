# Roadmap

## Priority 1: Reliability

- Add source metadata such as authority, URL, publication date, and verification date.
- Prevent regional retrieval fallback from selecting a municipality document for the wrong location.
- Return the retrieved scope and source name with each answer.
- Add backend health and readiness checks.
- Add tests for language, location, retrieval scope, and unavailable sources.

## Priority 2: Better Disposal Decisions

- Represent disposal routes separately from bin colors.
- Support routes such as `Altglascontainer`, `Pfandautomat`, `Wertstoffhof`, and `Sonderabfallstelle`.
- Let deterministic rules decide the route before the language model explains it.
- Add an explicit uncertainty response when evidence is insufficient.

## Priority 3: Location Expansion

Do not attempt to maintain every German city manually. Add municipality packs only when official documents are available and maintained. Keep Germany-wide guidance as the fallback and label unsupported locations clearly.

## Priority 4: Operations and Security

- Restrict CORS to trusted frontend origins.
- Avoid logging image data or credentials.
- Add rate limits and payload-size limits.
- Add structured application logging.
- Add automated dependency and build checks.

## Deferred Camera Work

The current camera stabilization is sensitive and should remain unchanged while non-camera improvements are implemented. Any future camera adjustment should be isolated, benchmarked, and reversible.
