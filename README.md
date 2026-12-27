<div align="center">

  # 🛡️ Cloak

  **A 100% offline, browser-based Privacy Redactor & Sanitizer for images, screenshots, and code snippets.**

  [![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-10B981?style=for-the-badge&logo=githubpages&logoColor=white)](https://i-am-debapriyo.github.io/Cloak/)
  [![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
  [![Privacy](https://img.shields.io/badge/Privacy-100%25_Offline-09090B?style=for-the-badge&logo=shield&logoColor=10B981)](#privacy-guarantee)
  [![Built With](https://img.shields.io/badge/Built_With-HTML5_Canvas_%26_JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#tech-stack)

  <p align="center">
    <a href="#-features">Features</a> •
    <a href="#-how-it-works">How It Works</a> •
    <a href="#-privacy-guarantee">Privacy</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-contributing">Contributing</a>
  </p>

</div>

---

## ✨ Why Cloak?

Every day, we share screenshots of assignments, chats, receipts, and error logs online—or paste code snippets into AI tools and forums. Uploading private images to random online editors puts your personal data at risk.

**Cloak** solves this by giving you a fast, sleek, zero-upload privacy workspace that runs **entirely inside your browser**. Nothing is ever sent to a server.

---

## 🚀 Features

### 🖼️ Image & Screenshot Redactor
* **Drag & Drop or Paste:** Load any image or press `Ctrl+V` (`Cmd+V`) to paste a screenshot directly from your clipboard.
* **Smart Redaction Tools:** Easily draw **Blackout Boxes**, **Pixelate/Blur** zones, or **Highlighters** with adjustable intensity and corner radius.
* **Automatic Metadata Stripping:** Exporting an image via HTML5 Canvas automatically removes hidden **EXIF, GPS location, and device metadata**.
* **Flexible Export:** Download clean images in `PNG`, `JPG`, or `WebP` format with instant file size preview.

### 💻 Text & Code Sanitizer
* **Instant Pattern Redaction:** Paste raw text, terminal logs, or source code on the left and instantly get a sanitized copy on the right.
* **Catches Sensitive Data:** Automatically detects and replaces emails, phone numbers, IP addresses, and API keys/tokens with clean placeholders like `[REDACTED_EMAIL]` and `[REDACTED_KEY]`.
* **One-Click Copy:** Ready to share safely on Discord, GitHub Issues, or AI chats.

---

## ⚙️ How It Works

```text
[ Your Image / Code ] ──► [ Browser Memory (HTML5 Canvas & Regex) ] ──► [ Clean Export ]
                                        │
                            ❌ No Server / No Uploads
                            ❌ No Tracking / No Cookies
