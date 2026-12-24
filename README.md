<!-- project-guide -->
# Tryvity · Garment preview extension

[**Download release**](https://github.com/PrShivashish/Tryvity/releases/tag/v1.1.0) · [Browse source](https://github.com/PrShivashish/Tryvity/tree/main) · [Commit history](https://github.com/PrShivashish/Tryvity/commits/main/)

Start with the Chromium release. Follow a garment selection from the page into the extension popup. The generated preview is an illustration, not a sizing guarantee.

<details>
<summary><strong>Follow the implementation</strong></summary>

[manifest.json](./manifest.json) → [content.js](./content.js) → [popup.js](./popup.js) → [tests](./tests)

</details>

<!-- /project-guide -->

---

# Tryvity

Tryvity is a Chrome extension for previewing a garment against a photo while browsing supported stores. The preview is a generated illustration. It cannot determine measurements, size or fit.

## Run locally

1. In Chrome, open `chrome://extensions`, enable developer mode and load the unpacked extension folder.
2. Open a product page on Amazon India or US, Flipkart, Myntra, Ajio, Zara or H&M. Use the extension icon to open the panel.
3. Choose a photo you are permitted to use. Check that the selected product and image are correct.
4. Enter a personal Gemini API key in the panel. It stays in the panel's memory and is cleared when the panel closes. Do not put it in a file or package a shared key.
5. Select **Try On** and review the consent prompt. The extension sends both images to Google for generation. A second request may be made if the first image looks unchanged. Provider access, quota and charges depend on your account.
6. Choose **Clear saved photos and history** when finished. This clears local copies. It cannot withdraw an image already sent to Google.

## What to verify

- The extension checks whether a file can be decoded before storing a photo. A renamed text file should fail.
- Automatic page access is limited to the listed shops. Clicking the toolbar button can also request temporary access to the active tab.
- If a shop blocks downloads of product images or the model is unavailable, generation can fail. Check the image and quota before retrying.
- The extension calls the Gemini 3.1 Flash Image endpoint. Its browser tests do not generate images or verify the quality of virtual fitting.

## Tests

Run `npm ci`, `npx playwright install chromium` and `npm test`. The Playwright suite checks upload validation and deletion in a popup fixture. A separate Chromium test loads the actual Manifest V3 extension in an isolated profile, checks host permissions and confirms the entered key is absent from local storage after reload.

For public distribution, package only the manifest, runtime JavaScript, popup HTML and stylesheet, and referenced icons. Do not include local keys, test data, build dependencies or user photos. A shared service should keep provider credentials on its server. Review [Google's API key guidance](https://ai.google.dev/gemini-api/docs/api-key) and [model availability](https://ai.google.dev/gemini-api/docs/image-generation) before distribution.
