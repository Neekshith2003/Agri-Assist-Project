# 🌾 Agri-Assist Project

Agri-Assist is a full-stack agricultural web application built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) with a **Flask API** for AI-based features.  
It provides smart tools for farmers to detect plant diseases, choose the right crops, and sell their yields through an integrated e-commerce platform.

---

## 🚀 Features

### 🌱 Crop-related Issues Module
- **Plant Disease Detection:** Uses a deep learning model (ResNet9) to identify plant diseases from uploaded images.
- **Crop Recommendation:** Suggests suitable crops using a **Random Forest** model based on soil and weather data.

### 🛒 Yield Marketing Module
- Farmers can list and sell their crops online.
- Includes image uploads using **Cloudinary**.
- Provides a simple dashboard for managing listings and orders.

---

## 🧰 Tech Stack

### Frontend:
- React.js  
- Axios, React Router DOM  
- React Bootstrap, Toast Notifications  

### Backend:
- Node.js, Express.js  
- MongoDB (Mongoose ORM)  
- Cloudinary (for image handling)  

### Machine Learning (AI API):
- Flask (Python backend)
- ResNet9 for plant disease detection
- Random Forest for crop recommendation

---

## ⚙️ Installation Guide

### 1️⃣ Clone this repository
```bash
git clone https://github.com/Neekshith2003/Agri-Assist-Project.git
