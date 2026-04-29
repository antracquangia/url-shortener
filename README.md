# 🔗 URL Shortener

A fast, concurrent URL shortener web application built with a modern web stack. This project demonstrates how to use an in-memory **Hash Table** for O(1) time complexity lookups, ensuring quick redirection and the ability to handle multiple users simultaneously.

## ✨ Features

* **Instant Link Shortening:** Convert long, unwieldy URLs into compact, shareable links.
* **High Performance (O(1) Lookup):** Uses an in-memory Hash Table (`Map` in TypeScript) to store and retrieve URLs instantly.
* **Concurrency Support:** The Express backend leverages Node.js's asynchronous, event-driven architecture to handle multiple concurrent users efficiently.
* **Robust Error Handling:** Strict client-side and server-side validation (Regex-based URL checking, try-catch blocks) with clear error alerts.
* **1-Click Copy:** Easily copy generated short links to your clipboard.
* **Recent Links History:** Keeps track of recently shortened links during your session.

## 🛠️ Tech Stack & Tools

### Frontend
* **React 19:** Modern UI library for building component-based, interactive interfaces.
* **TypeScript:** For strict type safety and better developer experience.
* **Tailwind CSS 4:** Utility-first CSS framework for rapid, responsive styling.
* **Vite:** High-performance frontend tooling and bundler.
* **Lucide React:** Beautiful, consistent, and customizable UI icons.

### Backend
* **Node.js & Express (v4):** Fast, minimalist web framework for setting up the API routes and handling redirection logic.
* **TSX:** TypeScript execution environment to run the backend natively without a separate build step.

### Core Logic
* **Hash Table Data Structure:** The core storage mechanism maps unique 6-character alphanumeric keys to their original URL values, guaranteeing extremely fast read/write operations.
