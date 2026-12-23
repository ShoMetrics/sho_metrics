# Changelog

All notable changes to ShoMetrics will be documented in this file.

## Unreleased

## v0.5.0

### Stream Deck plugin

- Fixed the System & Battery action showing `N/A` instead of the battery percentage on macOS 27 ([#8](https://github.com/ShoMetrics/sho_metrics/issues/8)).
- Improved network speed tracking on Windows for adapters with similar names, such as `Ethernet 2` and `Ethernet2`. Existing adapter selections are preserved.

### Windows Helper

- Windows Helper remains at v0.2.0 with no changes. Existing v0.2.0 installations do not need an update.

## v0.4.0

### Stream Deck plugin

- Fixed incorrect unit selection in Bit/s mode that caused network speeds to display as `999 Kb/s` or `999 Mb/s` ([#7](https://github.com/ShoMetrics/sho_metrics/issues/7)).
- Fixed low network traffic in Bit/s mode incorrectly displaying zero below 8 Kbps.

### Windows Helper

- Windows Helper remains at v0.2.0 with no changes. Existing v0.2.0 installations do not need an update.

## v0.3.0

### Stream Deck plugin

- Added used and free capacity display modes for RAM, VRAM, and disk usage widgets.
- Improved text rendering with bundled static Inter font weights.

### Windows Helper

- Windows Helper remains at v0.2.0. The attached installers are the original v0.2.0 files, unchanged and not rebuilt. Existing v0.2.0 installations do not need an update.

## v0.2.0

### Stream Deck plugin

- Improved the Stream Deck+ touch strip layouts: centered text, clearer sparkline values, and better gauge and progress bar spacing.
- Single-direction network and disk views now show the full word (Upload, Download, Read, Write) instead of short codes.
- Threshold colors now follow the metric's progress consistently.
- The Property Inspector now flags when the Helper needs updating and can open the Helper Control Panel directly.
- Keeps a healthy battery reading on screen across sleep and wake.

### Windows Helper

- More accurate hardware sensor health on machines using PawnIO.
- The Control Panel now stays a single window and brings itself to the front.
- The installer's finished page now recommends a restart.

Plus various minor visual and copy fixes.

## v0.1.0

First release.

- Initial Stream Deck plugin release.
- Includes ShoMetrics Windows Helper for hardware metrics that require native Windows access.

## v0.0.1

Pre-release.

- Early validation build for packaging, installation, and release workflow testing.
