const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
    // A username is valid (available) if no registered user already has it
    const usersWithSameName = users.filter((user) => user.username === username);
    return usersWithSameName.length === 0;
}

const authenticatedUser = (username,password)=>{ //returns boolean
    // Check the username and password match a registered user
    const validUsers = users.filter((user) => user.username === username && user.password === password);
    return validUsers.length > 0;
}

//only registered users can login
regd_users.post("/login", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(404).json({ message: "Error logging in: username and password are required" });
    }

    if (authenticatedUser(username, password)) {
        const accessToken = jwt.sign({ data: password }, 'access', { expiresIn: 60 * 60 });

        req.session.authorization = { accessToken, username };
        return res.status(200).json({ message: "User successfully logged in" });
    } else {
        return res.status(208).json({ message: "Invalid Login. Check username and password" });
    }
});

// Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review || req.body.review;
    const username = req.session.authorization['username'];

    if (!books[isbn]) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
    if (!review) {
        return res.status(400).json({ message: "Review text is required" });
    }

    // One review per user per book: a second review from the same user replaces the first
    const isUpdate = Object.prototype.hasOwnProperty.call(books[isbn].reviews, username);
    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: `The review for the book with ISBN ${isbn} has been ${isUpdate ? "updated" : "added"}.`,
        reviews: books[isbn].reviews
    });
});

// Delete a book review (users can only delete their own review)
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization['username'];

    if (!books[isbn]) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
    if (!books[isbn].reviews[username]) {
        return res.status(404).json({ message: `No review by ${username} found for the book with ISBN ${isbn}` });
    }

    delete books[isbn].reviews[username];
    return res.status(200).json({
        message: `Review for the book with ISBN ${isbn} posted by the user ${username} deleted.`,
        reviews: books[isbn].reviews
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
