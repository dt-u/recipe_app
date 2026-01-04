# Recipe Management App

A full-stack culinary application designed for food enthusiasts to store, manage, and share their favorite recipes. The app features a secure backend API and a responsive frontend interface.

## 🍳 Features

*   **Secure Accounts:** User registration and login protected by **BCrypt** hashing and **JWT** authentication.
*   **Recipe CRUD:** Full Create, Read, Update, and Delete capabilities for personal recipes.
*   **Visuals:** Support for uploading and displaying food photography.
*   **Security:** Implements **Helmet** for HTTP header security and **Express-Validator** for input sanitization.
*   **Notifications:** Integrated **Nodemailer** for email communications (e.g., password resets).

## 💻 Tech Stack

### Server (Backend)
*   **Node.js & Express.js:** RESTful API architecture.
*   **MySQL:** Relational database for structured data storage.
*   **Authentication:** JSON Web Tokens (JWT).

### Client (Frontend)
*   **React.js:** Dynamic and responsive user interface.
*   **CSS/Styling:** Modular component styling.

## 🛠 Installation

### Backend
1.  Navigate to the server directory: `cd server`
2.  Install dependencies: `npm install`
3.  Configure `.env` file with database credentials and JWT secret.
4.  Start the server: `npm run dev`

### Frontend
1.  Navigate to the client directory: `cd client`
2.  Install dependencies: `npm install`
3.  Start the application: `npm start`

## 📄 License
MIT
