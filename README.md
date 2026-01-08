# Font Size Finder 🔍

A premium Chrome Extension to find and highlight small (or large) text on any webpage. Useful for designers, developers, and accessibility auditing.

## Features

- **Smart Detection**: Finds text based on computed font size (e.g., `< 14px`, `>= 20px`).
- **Visual Feedback**: Highlights matching text with your chosen color.
- **Deep Search**: Ignores container elements and targets only the actual text nodes.
- **Persistence**: Remembers your settings and automatically highlights new content (SPA support with MutationObserver).
- **Premium UI**: Sleek dark mode interface.

## Installation

### From Source (Developer Mode)
1. Clone this repository.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked**.
5. Select the folder containing this project.

## Usage

1. Click the extension icon in your toolbar.
2. Set your criteria:
   - **Size**: Target font size in pixels.
   - **Operator**: `<` (less than), `=`, `>` (greater than), etc.
   - **Color**: Choose a highlight color.
3. Click **Find & Highlight**.

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## License

[MIT](LICENSE)
