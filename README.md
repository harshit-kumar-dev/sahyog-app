<p align="center">
  <img src="./assets/sahyog-banner.png" alt="Sahyog - Campus Peer Learning" width="100%" />
</p>

<h1 align="center">Sahyog</h1>

<p align="center">
  <b>Decentralized Campus Peer-to-Peer Learning &amp; Skill Exchange Ecosystem</b><br>
  <i>Empowering students to share knowledge, discover study buddies, and master new skills through a time-banked credit economy.</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-Expo_v52-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native" />
  <img src="https://img.shields.io/badge/Node.js-Express_v4-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose_v8-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TypeScript-v5.3-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Campus-Swaminarayan_University-F59E0B?style=for-the-badge&logo=google-maps&logoColor=white" alt="Campus" />
  <img src="https://img.shields.io/badge/License-ISC-blue?style=for-the-badge" alt="License" />
</p>

---

## 📖 Executive Summary

**Sahyog (सहयोग)** is a full-stack campus collaboration platform developed specifically for university students. Rather than relying on commercial tutors or isolated self-study, Sahyog introduces an equal-opportunity **Time-Banking Credit System**:

> **The Core Rule:** *1 Hour of Teaching = 1 Time Credit Earned.*  
> Students use their earned credits to request 1-on-1 mentorship or collaborative study partner sessions from any other student across campus departments.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Frontend["📱 Mobile Client (React Native / Expo)"]
        UI["UI Screens & Navigation"]
        Client["API Client & Secure Storage"]
        UI --> Client
    end

    subgraph Backend["⚙️ Backend Server (Node.js / Express)"]
        Auth["JWT Authentication Middleware"]
        Services["Controllers & Business Logic\n(Auth, Skills, Sessions, Credits)"]
        Auth --> Services
    end

    subgraph Database["🍃 Database (MongoDB)"]
        DB[("MongoDB Collections\n(Users, Skills, Requests, Sessions)")]
    end

    Client -->|"REST API / JSON"| Auth
    Services -->|"Mongoose ODM"| DB
```

---

## 🗄️ Database Entity-Relationship Model (ERD)

```mermaid
erDiagram
    USER ||--o{ USER_SKILL : registers
    USER ||--o{ LEARNING_REQUEST : initiates_as_sender
    USER ||--o{ LEARNING_REQUEST : receives_as_recipient
    USER ||--o{ SESSION : participates
    USER ||--o{ CREDIT_TRANSACTION : owns
    USER ||--o{ WORKSHOP : hosts
    USER }o--o{ WORKSHOP : attends

    SKILL ||--o{ USER_SKILL : categorized_in
    SKILL ||--o{ LEARNING_REQUEST : requested_for
    SKILL ||--o{ SESSION : subject_of

    USER {
        ObjectId _id PK
        string name
        string email
        string password
        string college
        string campus
        string gender
        int credits
        int karma
        int sessionsTaughtCount
        int sessionsLearnedCount
        object socialLinks
    }

    SKILL {
        ObjectId _id PK
        string name
        string category
        string description
    }

    USER_SKILL {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId skillId FK
        string type "TEACH | LEARN | CO_STUDY"
        string proficiency "Beginner | Intermediate | Advanced"
        string pricingType "FREE | PAID"
        int fee
        string description
        boolean shareSocials
    }

    LEARNING_REQUEST {
        ObjectId _id PK
        ObjectId senderId FK
        ObjectId receiverId FK
        ObjectId skillId FK
        string status "Pending | Accepted | Rejected | Cancelled"
        string message
        string preferredTime
        boolean shareSocials
    }

    SESSION {
        ObjectId _id PK
        ObjectId mentorId FK
        ObjectId learnerId FK
        ObjectId skillId FK
        string status "Scheduled | Completed | Cancelled"
        date scheduledAt
        string venue
        int creditsExchanged
        boolean confirmedByHost
        boolean confirmedByAttendee
    }

    CREDIT_TRANSACTION {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId relatedUserId FK
        int amount
        string type "EARNED | SPENT | INITIAL_BONUS"
        string description
    }

    WORKSHOP {
        ObjectId _id PK
        ObjectId hostId FK
        string title
        string description
        string category
        date scheduledAt
        string venue
        int maxSeats
        ObjectId[] participants FK
        string status "Upcoming | Completed | Cancelled"
    }
```

---

## ✨ Core Features & Platform Highlights

### 1. 🎯 Three Distinct Peer Exchange Modes
- **Campus Mentors (`TEACH`):** Students with proficiency in specific subjects or creative disciplines who guide peers. Mentors can offer sessions for **1 Free Time-Credit** or optional paid pricing.
- **Learners (`LEARN`):** Students seeking a mentor to teach them. Peer cards show an instant **"Offer Mentorship"** action.
- **Collaborative Study Buddies (`CO_STUDY`):** Students preparing for coding interviews, LeetCode, GATE, or exams who want a study partner. Peer cards display **"Let's Study Together"**.

### 2. 📍 Interactive Campus Hub Map
- Geolocation exploration calibrated for **Swaminarayan University, Gandhinagar** (Central Library, FET Computer Science Labs, SAC Seminar Hall, Gazebo Study Hub, and Health Sciences Wing).
- Displays active mentors and study pods with skill names as primary titles and mentor details formatted without text clipping.

### 3. 🏷️ Real-Time "Requested" Badges
- Dynamically checks sent requests against discovered peers. Once a request is dispatched, the action button transitions into a green **"✓ Requested"** (or **"Connected"**) badge, preventing duplicate accidental requests.

### 4. 🔗 Verified Portfolios & Privacy Consent
- Students can showcase **LinkedIn, GitHub, LeetCode, Instagram**, and two custom portfolio links directly on their profile.
- When requesting mentorship or study partners, an explicit consent toggle lets students choose whether to share their portfolio links with the recipient.

### 5. 👥 Group Workshops & Verified Attendance
- Students can organize and attend multi-seat group workshops (e.g. *Git & GitHub Masterclass*, *React Native Zero-to-Hero*).
- Hosted sessions require mentor verification upon completion to maintain credit integrity.

---

## 📡 API Reference Overview

| Module | Endpoint | Method | Description |
|---|---|---|---|
| **Auth** | `/api/auth/register` | `POST` | Register a new campus student |
| **Auth** | `/api/auth/login` | `POST` | Authenticate student and issue JWT token |
| **Auth** | `/api/auth/me` | `GET` | Retrieve logged-in student profile & credit balance |
| **Skills** | `/api/skills` | `GET` | List available skill topics by category |
| **Skills** | `/api/skills/my` | `GET` | Get current user's teaching, learning, and study goals |
| **Skills** | `/api/skills/user-skills` | `POST` | Add a skill or study goal (`TEACH`, `LEARN`, `CO_STUDY`) |
| **Skills** | `/api/skills/user-skills/:id` | `DELETE`| Remove a skill from student profile |
| **Discover** | `/api/discover` | `GET` | Filter peers by category, search query, and role mode |
| **Discover** | `/api/discover/nearby` | `GET` | Fetch active campus zones, mentors, and study hubs |
| **Requests** | `/api/requests` | `POST` | Send 1-on-1 mentorship or study partner request |
| **Requests** | `/api/requests/sent` | `GET` | Retrieve requests sent by student |
| **Requests** | `/api/requests/received` | `GET` | Retrieve requests received by student |
| **Requests** | `/api/requests/:id/status` | `PUT` | Accept or reject session request |
| **Sessions** | `/api/sessions` | `GET` | List upcoming, past, and role-filtered sessions |
| **Sessions** | `/api/sessions/:id/confirm-completion` | `POST` | Verify session completion & transfer credits |
| **Credits** | `/api/credits/balance` | `GET` | Fetch real-time time-bank credit balance |
| **Credits** | `/api/credits/transactions` | `GET` | Get immutable credit transaction ledger |
| **Workshops**| `/api/workshops` | `GET` | Browse upcoming group campus workshops |
| **Workshops**| `/api/workshops/:id/join` | `POST` | RSVP to attend a group workshop |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18.0 or later)
- **MongoDB** (Local instance or MongoDB Atlas URI)
- **Expo Go** app on your physical mobile device, or Android Studio / Xcode Simulator

### 2. Backend Setup
```bash
# 1. Navigate to backend directory
cd backend

# 2. Install dependencies
npm install

# 3. Create .env configuration
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/sahyog
# JWT_SECRET=your_jwt_secret_key

# 4. (Optional) Populate database with initial campus mentors & skills
npm run seed

# 5. Start development server
npm run dev
# Server will start on http://localhost:5000
```

### 3. Mobile Client Setup
```bash
# 1. Navigate to mobile directory
cd ../mobile

# 2. Install dependencies
npm install

# 3. Start Expo development server
npx expo start
```
- Press `a` to open Android Emulator.
- Press `i` to open iOS Simulator.
- Scan the printed QR code with the **Expo Go** mobile app on your physical phone.

---

## 📄 License

This project is licensed under the **ISC License**. Developed for academic peer collaboration at **Swaminarayan University, Gandhinagar**.
