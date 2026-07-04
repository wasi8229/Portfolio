# 3D Animated Portfolio (with Admin Dashboard)

A fully animated, dark-themed 3D portfolio website — with a rotating Three.js earth
in the background, particle network animation, 3D tilt cards, scroll-reveal
animations, a password-protected admin dashboard to edit everything (text, images,
videos, documents, projects, certificates, achievements, education, notes), file
uploads, and a simple JSON-file database. Password is hashed with SHA-256.

## What you get

- **Public portfolio page** (`/`) — animated hero with rotating 3D earth, floating
  info cards, skills, projects, services, certifications, achievements, education,
  notes, and contact sections — all driven by data from the database, not hardcoded.
- **Login page** (`/login`) — protects the dashboard with a SHA-256-hashed password.
- **Admin dashboard** (`/admin`) — after logging in, edit every single section of the
  portfolio: profile info, hero image, CV file, floating/side cards, stats bar,
  about text, skills, projects (with image/video upload), services, certifications
  (image or PDF upload), achievements, education, notes, contact info, and change
  your password. A gear icon (⚙) in the main site's navbar takes you to
  the login/dashboard.
- **File uploads** — upload images, videos, and documents (PDF/Word/etc.) directly
  from the dashboard; files are stored in the `uploads/` folder and served publicly.
- **Database** — a simple `data/db.json` file acts as the database (no external
  database server needed). All content edits are saved here automatically.

## Requirements

- [Node.js](https://nodejs.org) version 18 or newer (includes `npm`).

## How to run it

1. **Unzip** this project folder and open it in VS Code (or any editor).
2. Open a terminal in the project folder (in VS Code: `Terminal → New Terminal`).
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. You'll see:
   ```
   Portfolio server running!
   Open  http://localhost:3000  in your browser
   Admin login at  http://localhost:3000/login
   Default password: admin123  (change it from the admin dashboard!)
   ```
6. Open **http://localhost:3000** in your browser to see the live portfolio.
7. Open **http://localhost:3000/login** (or click the ⚙ icon in the navbar) and log
   in with the default password: `admin123`
8. Go to the **Security** tab in the dashboard and change the password to something
   only you know.

## Editing your portfolio

Everything is editable from the admin dashboard — no code changes needed:

| Dashboard Tab      | What it controls                                              |
|---------------------|-----------------------------------------------------------------|
| Profile / Hero      | Your name, title, bio, hero photo, CV file, social links        |
| Hero Cards          | The floating code/list cards next to your photo                |
| Stats Bar           | The 4 stat boxes at the bottom of the hero section              |
| About               | The About Me section heading and paragraph                      |
| Skills              | Skill names and progress bar percentages                        |
| Projects            | Add/edit/delete projects, upload images or short videos          |
| Services            | The services/offerings cards                                    |
| Certifications      | Upload certificate images or PDF files                          |
| Achievements        | Your achievements, with optional images                         |
| Education           | Your education timeline                                         |
| Notes               | Free-form notes you want visible on your site                   |
| Contact             | The contact section heading and text                            |
| Security            | Change your admin password (SHA-256 hashed, never stored plain) |

Every tab has its own **Save** button — click it after making changes so they're
written to `data/db.json`. Uploaded files land in the `uploads/` folder and are
referenced automatically once you save.

## Project structure

```
portfolio/
├── server.js              # Express server: auth, API, file uploads
├── package.json
├── data/
│   └── db.json             # your "database" — all portfolio content + password hash
├── uploads/                 # uploaded images/videos/documents
└── public/
    ├── index.html           # public portfolio page
    ├── login.html           # admin login page
    ├── admin.html           # admin dashboard page
    ├── css/
    │   ├── style.css        # main site styling + animations
    │   └── admin.css        # login & dashboard styling
    └── js/
        ├── main.js          # renders portfolio data, scroll reveal, 3D tilt
        ├── earth.js         # Three.js rotating 3D earth background
        ├── particles.js     # animated particle network background
        ├── login.js         # login form logic
        └── admin.js         # full dashboard logic (CRUD + uploads)
```

## Notes on security

- The admin password is never stored in plain text — only its SHA-256 hash is
  saved in `data/db.json`.
- Sessions use secure server-side cookies (`express-session`) that expire after
  8 hours of inactivity.
- This project is meant for personal/local or small-scale hosting. If you deploy
  it publicly, make sure to:
  - Change the `secret` value inside `server.js` (`express-session` config).
  - Serve it over HTTPS.
  - Change the default password immediately after first login.

## Adding more sections yourself (optional)

If you ever want to add a brand-new section beyond what's built in, the pattern is:
1. Add a new key to `data/db.json` with your data shape.
2. Add a `<section>` in `public/index.html` and render it in `public/js/main.js`.
3. Add a new sidebar tab + render function in `public/js/admin.js` following the
   pattern used for Projects/Notes/etc. (`renderList` helper).

Enjoy your new portfolio! 🚀
