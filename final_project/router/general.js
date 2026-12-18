const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const axios = require('axios');
const BASE_URL = "http://localhost:5000";
const public_users = express.Router();

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
  
    if (!username || !password) {
      return res.status(400).json({message: "Username and password are required"});
    }
  
    const userExists = users.some((user) => user.username === username);
    if (userExists) {
      return res.status(409).json({message: "User already exists!"});
    }
  
    users.push({"username": username, "password": password});
    return res.status(200).json({message: "User successfully registered. Now you can login"});
  });

// Task 1: Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.send(JSON.stringify(books, null, 4));
});

// Task 2: Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const book = books[req.params.isbn];
  if (book) {
    return res.send(JSON.stringify(book, null, 4));
  }
  return res.status(404).json({message: "Book not found"});
});

// Task 3: Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  const result = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author === author) {
      result[isbn] = books[isbn];
    }
  });
  if (Object.keys(result).length > 0) {
    return res.send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({message: "No books found for this author"});
});
  
// Task 4: Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  const result = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title === title) {
      result[isbn] = books[isbn];
    }
  });
  if (Object.keys(result).length > 0) {
    return res.send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({message: "No books found with this title"});
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const book = books[req.params.isbn];
  if (!book) {
    return res.status(404).json({message: "Book not found"});
  }
  if (Object.keys(book.reviews).length === 0) {
    return res.json({message: "No reviews found for this book."});
  }
  return res.send(JSON.stringify(book.reviews, null, 4));
});

// Task 10: Get all books using async/await with Axios
public_users.get('/async/books', async (req, res) => {
    try {
      const response = await axios.get(`${BASE_URL}/`);
      return res.status(200).json(response.data);
    } catch (error) {
      return res.status(500).json({message: "Error fetching book list", error: error.message});
    }
  });
  
  // Task 11: Get book by ISBN using a Promise with Axios
  public_users.get('/async/isbn/:isbn', (req, res) => {
    axios.get(`${BASE_URL}/isbn/${req.params.isbn}`)
      .then((response) => res.status(200).json(response.data))
      .catch((error) => {
        const status = error.response ? error.response.status : 500;
        return res.status(status).json({message: "Error fetching book by ISBN", error: error.message});
      });
  });
  
  // Task 12: Get books by author using async/await with Axios
  public_users.get('/async/author/:author', async (req, res) => {
    try {
      const author = encodeURIComponent(req.params.author);
      const response = await axios.get(`${BASE_URL}/author/${author}`);
      return res.status(200).json(response.data);
    } catch (error) {
      const status = error.response ? error.response.status : 500;
      return res.status(status).json({message: "Error fetching books by author", error: error.message});
    }
  });
  
  // Task 13: Get books by title using async/await with Axios
  public_users.get('/async/title/:title', async (req, res) => {
    try {
      const title = encodeURIComponent(req.params.title);
      const response = await axios.get(`${BASE_URL}/title/${title}`);
      return res.status(200).json(response.data);
    } catch (error) {
      const status = error.response ? error.response.status : 500;
      return res.status(status).json({message: "Error fetching books by title", error: error.message});
    }
  });

module.exports.general = public_users;
