BlogSpace – Blog Management System with Authentication

About the Project

BlogSpace is a web-based blog management application. Users can explore articles and, after logging in, create, edit, and delete their own articles.

The project uses React for the frontend, Node.js and Express.js for the backend, and MongoDB for database management. JWT authentication is used to protect user accounts and blog operations.

Features

- User Registration (Signup)
- User Login and Logout
- Secure password hashing
- JWT-based authentication
- View and explore articles
- Search and filter articles
- Create new articles
- Edit existing articles
- Delete articles
- Protected routes for authenticated users
- Responsive user interface

Technologies Used

Frontend

- React.js
- JavaScript
- HTML
- CSS
- React Router

Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- bcryptjs
- JSON Web Token (JWT)

Project Structure

blog-ui/
│
├── backend/
│   ├── models/
│   │   └── User.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── screenshots/
│   ├── homepage.png
│   ├── signup.png
│   ├── login.png
│   ├── dashboard.png
│   ├── create-article.png
│   ├── edit-article.png
│   └── authentication.png
│
├── package.json
└── README.md

Installation and Setup

1. Clone the Repository

git clone YOUR_GITHUB_REPOSITORY_URL

2. Open the Project

cd blog-ui

3. Install Frontend Dependencies

npm install

4. Install Backend Dependencies

cd backend
npm install

5. Configure Environment Variables

Create a ".env" file inside the "backend" folder.

Add the following:

MONGO_URI=your_mongodb_connection_string
PORT=5001
JWT_SECRET=your_private_secret_key

Use your own MongoDB connection string and a private JWT secret. Do not upload your ".env" file to GitHub.

6. Start the Backend

Inside the backend folder, run:

npm run dev

7. Start the Frontend

Open another terminal in the project root folder and run:

npm run dev

Open the local URL displayed in the terminal.

API Endpoints

Authentication

Method| Endpoint| Description
POST| "/api/auth/signup"| Register a new user
POST| "/api/auth/login"| Login user
GET| "/api/auth/profile"| Get logged-in user profile

Blog Operations

Method| Endpoint| Description
GET| "/api/posts"| Get all articles
GET| "/api/posts/:id"| Get a single article
POST| "/api/posts"| Create an article
PUT| "/api/posts/:id"| Update an article
DELETE| "/api/posts/:id"| Delete an article

Note: Creating, updating, and deleting articles require a valid authentication token.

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

What I Learned

- Building a full-stack web application.
- Connecting React frontend with Express backend.
- Creating REST APIs.
- Working with MongoDB and Mongoose.
- Implementing user registration and login.
- Hashing passwords using bcryptjs.
- Implementing JWT authentication.
- Protecting API routes.
- Performing CRUD operations.
- Testing APIs and debugging errors.
- Managing project code using Git and GitHub.

Conclusion

Through this project, I gained practical experience in full-stack web development, database connectivity, REST API development, and user authentication. This project helped me understand how frontend and backend applications work together.

---

Project: BlogSpace – Blog Management System with Authentication
Developed by: Khairunnisa Athani