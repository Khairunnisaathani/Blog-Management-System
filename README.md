BlogSpace – Database to API Integration

Project Overview

BlogSpace is a blog application that connects a React frontend with an Express.js backend and MongoDB database. It allows users to register, log in, and manage articles.

Technologies Used

- React.js
- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript
- JWT Authentication
- bcrypt.js

Features

- User Registration and Login
- Secure Password Hashing
- JWT Authentication
- Create Articles
- View Articles
- Update Articles
- Delete Articles
- MongoDB Database Integration
- API Validation

Project Structure

blog-ui/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Post.js
│   ├── server.js
│   ├── package.json
│   └── .gitignore
├── screenshots/
├── src/
├── public/
├── package.json
└── README.md

Screenshots

1. Homepage

!["Homepage"](screenshots/homepage.png)

2. Signup Page

!["Signup"](screenshots/signup.png)

3. Login Page

!["Login"](screenshots/login.png)

4. Create Article

!["Create Article"](screenshots/Article.png)

5. Authentication

!["Authentication"](screenshots/Testing.png)

Updated Article

!["Updated Article"](screenshots/updatedarticle.png)

Backend

!["Backend"](screenshots/backend.png)

How to Run the Project

1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL

2. Install frontend dependencies

npm install

3. Install backend dependencies

cd backend
npm install

4. Configure environment variables

Create a ".env" file inside the backend folder:

PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

5. Start the backend

cd backend
npm run dev

6. Start the frontend in another terminal

npm run dev

What I Learned

Through this project, I learned how to connect a React frontend with an Express.js API and MongoDB database. I learned to create database models using Mongoose, implement user registration and login, hash passwords using bcrypt, and secure API routes using JWT authentication. I also learned how to perform CRUD operations such as creating, reading, updating, and deleting articles. This project improved my understanding of backend development, database integration, API testing, and full-stack application development.

Author

Khairunnisa Athani