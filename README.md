# FoodBridgeAI

# 🌉 FoodBridge AI — Surplus Food Redistribution Platform

**FoodBridge AI** is a full-stack web application designed to reduce food waste and combat hunger by connecting surplus food donors (restaurants, caterers, and individuals) with verified local NGOs in real time, enhanced with AI-powered food safety assessments.

---

## ✨ Key Features

### 1. Role-Based Access Control (JWT & Spring Security)
- **Donors:** List surplus food with quantity, pickup location, and expiry time; run AI food safety evaluations; review and approve/reject NGO pickup requests; report suspicious activity.
- **NGOs:** Browse active, non-expired food listings filtered by city; submit pickup requests; confirm completed pickups; receive real-time alerts when new food is posted or requests are approved.
- **Administrators:** Monitor platform-wide analytics (Total Donors, Total NGOs, Active Listings, Completed Redistributions), manage user accounts (Approve, Suspend, Delete), inspect master food listings across all statuses, and review user reports.

### 2. AI Food Safety & Shelf-Life Assessment
- Integrates with **OpenRouter AI** (with an intelligent heuristic fallback engine) to analyze food category, preparation/expiry time, and quantity—providing automated safety verdicts, freshness levels, estimated shelf life, urgency ratings, and storage recommendations before donation.

### 3. Real-Time Role-Based Notification System
- Interactive navbar notification bell with live unread badge counters, relative timestamps, mark-as-read controls, and direct route redirection tailored to Donor, NGO, and Admin workflows.

### 4. End-to-End Redistribution Lifecycle
`AVAILABLE` (Donor lists food) → `REQUESTED` (NGO claims pickup) → `APPROVED` (Donor confirms match) → `COMPLETED` (Pickup verified & analytics updated)

---

## 🛠️ Tech Stack

- **Frontend:** React (Vite), Bootstrap 5, Axios, React Router
- **Backend:** Java, Spring Boot, Spring Security (JWT Authentication), Spring Data JPA / Hibernate
- **Database:** MySQL
- **AI Integration:** OpenRouter API

---

## 📁 Project Structure

FoodBridgeAI/
├── FoodBridgeAI-backend/      # Spring Boot REST API, JWT Security, JPA Entities & AI Provider
└── FoodBridgeAI-frontend/     # React + Vite SPA, Role-Based Dashboards & Notification Drawer

---

## ⚙️ Local Setup & Installation

### Prerequisites
- **Java 17+** & **Maven**
- **Node.js 18+** & **npm**
- **MySQL 8+**

### 1. Database Setup
Create a MySQL database named `foodbridge` (Hibernate will auto-generate the tables on startup):
```sql
CREATE DATABASE foodbridge;
```

### 2. Backend Configuration (`FoodBridgeAI-backend`)
Configure the following environment variables in your IDE run configuration (or `.vscode/launch.json`):
```env
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
OPENROUTER_API_KEY=your_openrouter_api_key
ADMIN_EMAIL=admin@foodbridge.com
ADMIN_PASSWORD=your_admin_password
```
Run the Spring Boot application:
```bash
cd FoodBridgeAI-backend
mvn spring-boot:run
```
The backend API starts at `http://localhost:8080`.

### 3. Frontend Setup (`FoodBridgeAI-frontend`)
Install dependencies and start the Vite development server:
```bash
cd FoodBridgeAI-frontend
npm install
npm run dev
```
The web application runs at `http://localhost:5173`.

---

## 🔐 Security Highlights
- **Stateless JWT Authentication** with role-specific route protection across both React Router and Spring `SecurityFilterChain`.
- **BCrypt Password Hashing** for stored user credentials.
- **Environment-Driven Secrets** ensuring database passwords, API keys, and admin credentials are never committed to version control.
