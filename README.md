# SSLG - Calandagan National High School

A premium, production-level web application for the Supreme Secondary Learners Government (SSLG) of Calandagan National High School. Built with modern web technologies and Firebase integration.

## Features

- **Panel-Based Navigation**: Full-screen panels with smooth transitions (no scrolling)
- **Real-Time Data**: Dynamic content from Firebase Firestore
- **Admin Dashboard**: Complete CRUD operations for officials, projects, and about section
- **Image Upload**: Firebase Storage integration
- **Responsive Design**: Works on desktop and mobile devices
- **Premium UI**: Dark theme with glassmorphism effects, animations, and modern design

## Project Structure

```
SSLG CNHS Web/
├── index.html              # Main public website
├── admin.html              # Admin dashboard
├── css/
│   └── style.css           # Main stylesheet
├── js/
│   ├── firebase.js         # Firebase configuration
│   ├── app.js              # Main site functionality
│   └── admin.js            # Admin panel functionality
├── assets/
│   └── logo/
│       ├── logo.png        # Site logo
│       └── background_logo.png  # Background image
└── netlify.toml            # Deployment configuration
```

## Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore Database
4. Enable Firebase Storage
5. (Optional) Enable Firebase Authentication
6. Get your Firebase configuration and update `js/firebase.js`:

```javascript
const firebaseConfig = {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
};
```

### 2. Firestore Security Rules

Set these security rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null || request.resource.data.password == 'admin123';
    }
  }
}
```

### 3. Storage Security Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### 4. Assets

Place your images in the `assets/logo/` folder:
- `logo.png` - Website logo (recommended: 200x200px)
- `background_logo.png` - Background image (recommended: 1920x1080px)

### 5. Run Locally

Open `index.html` in your browser or use a local server:

```bash
npx serve .
```

### 6. Access Admin Panel

Navigate to `admin.html` and sign in with:
- Password: `admin123`
- Or use Firebase Authentication if configured

## Database Structure

### Collection: `officials`
```javascript
{
    id: "auto-generated",
    name: "John Doe",
    position: "President",
    image: "url-to-image"  // optional
}
```

### Collection: `projects`
```javascript
{
    id: "auto-generated",
    title: "Project Name",
    description: "Project description",
    image: "url-to-image"  // optional
}
```

### Document: `about/info`
```javascript
{
    description: "Who we are text",
    mission: "Our mission statement",
    vision: "Our vision statement",
    role: "Our role in school"
}
```

## Features

### Main Website
- **Home Panel**: Hero section with animated stats
- **Officials Panel**: Dynamic grid of SSLG officials
- **About Panel**: Mission, vision, and role information
- **Projects Panel**: Grid of school projects
- **Keyboard Navigation**: Arrow keys to switch panels
- **Mobile Responsive**: Collapsible sidebar on mobile

### Admin Panel
- **Dashboard**: Overview with quick stats
- **Officials Management**: Add, edit, delete officials with image upload
- **Projects Management**: Add, edit, delete projects with image upload
- **About Editor**: Edit mission, vision, description, and role
- **Live Preview**: Changes sync in real-time
- **Toast Notifications**: Success/error feedback
- **Confirmation Dialogs**: Prevent accidental deletions

## Deployment

### Netlify
1. Push to GitHub
2. Connect repository to Netlify
3. Deploy automatically

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## Tech Stack

- **HTML5**: Semantic markup
- **CSS3**: Flexbox, Grid, animations, glassmorphism
- **JavaScript (ES6+)**: Vanilla JS, modular architecture
- **Firebase**: Firestore, Storage, Authentication
- **Google Fonts**: Inter font family

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Credits

Developed for Supreme Secondary Learners Government  
Calandagan National High School

## License

All rights reserved. © 2024 SSLG - Calandagan National High School
