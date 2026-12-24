# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.2.0] - 2026-12-09

## [1.1.0] - 2026-12-08

### Added

- Meural cloud integration: one device per frame with a display (awake/sleeping) switch, read at a configurable interval.
- Scene trigger `frame_display_changed`, scene actions `set_display` and `refresh_frames`, dashboard widget `frames_status`, and a "Test the connection" button.
- Descriptions, manifest texts and documentation in English, French, German and Spanish; cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1): no bump needed.

### Removed

- The template demo devices and the Open-Meteo example driver.

[Unreleased]: https://github.com/gboulvin/gladys-meural-aura-nixplay/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/gboulvin/gladys-meural-aura-nixplay/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-meural-aura-nixplay/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/gboulvin/gladys-meural-aura-nixplay/releases/tag/v1.1.0
