# 🚑 MediResQ: AI-Powered Smart Emergency Ambulance & Hospital Recommendation System

> **A life-saving ecosystem bridging the gap between critical patients, rapid ambulance dispatch, and optimized hospital care.**

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socket.io&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-626CD9?style=for-the-badge&logo=Stripe&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)

---

## 📖 About The Project

**The Problem:** During medical emergencies, every second counts. Traditional ambulance booking processes are manual, lack real-time visibility, and often transport patients to hospitals ill-equipped for their specific emergency, leading to tragic delays in critical care. 

**The Solution:** MediResQ is a modern, full-stack, AI-driven emergency response platform. It acts as an intelligent dispatch system that not only connects patients to the nearest available ambulances in real-time but also utilizes an integrated AI symptom checker to recommend the most appropriate medical facilities based on the patient's condition, hospital bed availability, and specialization.

---

## ✨ Key Features

### 🧑‍⚕️ Patient App
* **AI Triage & Symptom Checker:** Powered by Gemini AI to provide instant medical context and immediate precautions while awaiting the ambulance.
* **Smart Hospital Recommendations:** Suggests optimal destination hospitals based on AI triage, specialized doctors, and real-time facility data.
* **Live Ambulance Tracking:** Real-time geospatial tracking of the dispatched ambulance on a live map.
* **Rapid SOS Bookings:** One-tap emergency request broadcasting to all nearby active ambulance drivers.

### 🚑 Driver App
* **Real-Time Dispatch Alerts:** Drivers receive instant broadcast requests for nearby emergencies.
* **Instant Accept & Navigation:** Swipe-to-accept functionality paired with turn-by-turn routing to the patient's exact coordinates.
* **Dynamic Status Updates:** Update ride status dynamically (Accepted -> Arrived -> En Route to Hospital -> Completed).

### ⚙️ Backend & Engine
* **Real-Time WebSockets Engine:** Lightning-fast, bidirectional Socket.io architecture handling live locations, ride confirmations, and destination updates.
* **PostgreSQL / Geolocation Logic:** High-performance relational database with robust geospatial querying for mapping distances between users and drivers.
* **Secure Payments:** Integrated Stripe infrastructure for seamless, frictionless fare calculation and processing.

---

## 🛠 Tech Stack Breakdown

### Frontend (Patient & Driver Apps)
* **Framework:** React Native, Expo
* **Navigation:** React Navigation (Native Stack, Bottom Tabs)
* **Mapping & Location:** React Native Maps, Expo Location
* **Payments UI:** Stripe React Native

### Backend Core & WebSockets
* **Runtime:** Node.js
* **Framework:** Express.js
* **Real-time Engine:** Socket.io
* **AI Integration:** Google GenAI SDK (Gemini 2.5 Flash)

### Database & ORM
* **Database:** PostgreSQL
* **ORM:** Prisma Client

### Third-Party APIs
* **Maps & Routing:** Google Maps API (Directions & Geocoding)
* **Payment Gateway:** Stripe API (Payment Intents & Webhooks)

---

## 🏗 System Architecture & Flow

```mermaid
sequenceDiagram
    autonumber
    participant P as Patient App
    participant B as Node.js / Express
    participant DB as PostgreSQL (Prisma)
    participant D as Driver App
    
    P->>B: POST /bookings (Location, AI Triage context)
    B->>DB: Insert Booking (Status: PENDING)
    B-->>D: Emit 'new_emergency_request' via Socket.io
    D->>B: PUT /bookings/:id/accept
    B->>DB: Update Booking (Status: ACCEPTED, Driver Assigned)
    B-->>P: Emit 'ride_confirmed' (Driver Details, ETA)
    
    rect rgb(200, 225, 255)
    Note over P,D: Real-Time Location Tracking
    loop Every 3 Seconds
        D-->>B: Emit 'driver_location_update' (Lat, Lng)
        B-->>P: Relay Location to Patient Map
    end
    end
    
    P->>B: POST /payments/create-payment-intent
    B-->>P: Return Stripe clientSecret
    P->>Stripe: Process UI Payment
    Stripe-->>B: Webhook: 'payment_intent.succeeded'
    B->>DB: Mark Booking as PAID
```

---

## 🗄 Database Schema Summary

The core domain logic is powered by Prisma ORM. Key tables include:

* **`User`**: Manages patient identities, secure auth (`password_hash`), emergency contacts, blood group, and JSON-based medical history.
* **`Driver`**: Stores ambulance driver profiles, live coordinates (`current_lat`, `current_lng`), vehicle details, and active status.
* **`Booking`**: The central transactional record linking a `User`, a `Driver`, and a `Hospital`. Stores pickup/destination coordinates, ride status, fare, and Stripe payment metadata.
* **`Hospital` & `Doctor`**: Relational tables cataloging medical facilities, bed availability, and associated medical specialists with their ratings and experience.

---

## 🚀 Getting Started / Installation Guide

### Prerequisites
* **Node.js** (v18+ recommended)
* **PostgreSQL** (running locally or via cloud provider)
* **Expo Go** app on your physical device (or iOS/Android simulator)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/mediresq.git
cd mediresq
```

### 2. Install Dependencies
**Backend:**
```bash
cd mediresq-node-backend
npm install
```
**Frontend:**
```bash
cd ../mediresq-frontend
npm install
```

### 3. Environment Variables setup
Create a `.env` file in **both** the backend and frontend directories based on these examples:

**Backend (`mediresq-node-backend/.env`):**
```env
DATABASE_URL="postgresql://username:password@localhost:5432/mediresq?schema=public"
JWT_SECRET="super_secret_jwt_key_here"
GEMINI_API_KEY="AIzaSy..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
PORT=8000
```

**Frontend (`mediresq-frontend/.env`):**
```env
EXPO_PUBLIC_API_URL="http://<YOUR_LOCAL_IP>:8000"
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSy..."
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

### 4. Database Initialization (Prisma)
Navigate to the backend folder and run the migrations to generate your PostgreSQL tables:
```bash
cd mediresq-node-backend
npx prisma migrate dev --name init
npx prisma generate
```

### 5. Start the Servers
**Start Backend Engine:**
```bash
# In mediresq-node-backend/
npm run start
# Server will run on http://0.0.0.0:8000
```

**Start Frontend Application:**
```bash
# In mediresq-frontend/
npx expo start --clear
```
_Scan the QR code in your terminal using the Expo Go app on your phone._

---

## 🔌 API Endpoints Overview

| Category | Method | Endpoint | Description |
| :--- | :---: | :--- | :--- |
| **Auth** | `POST` | `/api/v1/auth/register` | Register User/Driver with hashed passwords. |
| **Auth** | `POST` | `/api/v1/auth/login` | Authenticate and return JWT token. |
| **Profile** | `PUT` | `/api/users/profile` | Update medical history, blood group, contacts. |
| **Bookings**| `POST` | `/api/v1/bookings` | Create new emergency ride request. |
| **Bookings**| `PUT` | `/api/v1/bookings/:id/accept` | Driver accepts the emergency dispatch. |
| **Bookings**| `PUT` | `/api/v1/bookings/:id/destination` | Dynamically update destination hospital en-route. |
| **AI** | `POST` | `/api/v1/ai/analyze-symptoms` | Send symptoms to Gemini for instant triage. |
| **Payments**| `POST` | `/api/v1/payments/create-payment-intent`| Calculates fare and returns Stripe `clientSecret`. |
| **Webhooks**| `POST` | `/api/v1/payments/webhook` | Listens for Stripe success events (Raw body). |
