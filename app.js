
const express = require('express');
const mysql = require('mysql2');
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// view engine
app.set('view engine', 'ejs');

// mysql connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'node_site'
});

db.connect((err) => {
    if (err) {
        console.log('DB error:', err);
        return;
    }
    console.log('MySQL Connected');
});

// Landing page
app.get('/', (req, res) => {
    db.query("SELECT * FROM pages WHERE page_name='home'", (err, result) => {
        res.render('index', result[0]);
    });
});

// About page
app.get('/about', (req, res) => {
    db.query("SELECT * FROM pages WHERE page_name='about'", (err, result) => {
        res.render('about', result[0]);
    });
});

// Contact page
app.get('/contact', (req, res) => {
    db.query("SELECT * FROM pages WHERE page_name='contact'", (err, result) => {
        res.render('contact', result[0]);
    });
});



app.post('/contactttt', (req, res) => {
    // console.log(req.body); // check kya aa raha hai

    const { name, email, message } = req.body;
    const sql = "INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)";
    
    db.query(sql, [name, email, message], (err, result) => {
        if(err) {
            console.log('Insert Error:', err);
            return res.send('Error saving contact info');
        } else {
            console.log('Insert Success:', result);
            res.send('Thank you for contacting us!');
        }
    });
});


// GET /contactlist - Show all contacts
app.get('/contactlist', (req, res) => {
    const sql = "SELECT * FROM contacts ORDER BY created_at DESC";
    db.query(sql, (err, results) => {
        if(err) {
            console.log(err);
            res.send('Error fetching contacts');
        } else {
            // Pass results to EJS
            res.render('contactlist', { contacts: results, title: 'Contact List' });
        }
    });
});






// DELETE contact (GET request for simplicity, could also use POST/DELETE)
app.get('/contact/delete/:id', (req, res) => {
    const contactId = req.params.id;
    const sql = "DELETE FROM contacts WHERE id = ?";
    db.query(sql, [contactId], (err, result) => {
        if(err) {
            console.log(err);
            res.send('Error deleting contact');
        } else {
            res.redirect('/contactlist'); // Redirect back to contact list
        }
    });
});



// GET Edit Contact Page
app.get('/contact/edit/:id', (req, res) => {
    const contactId = req.params.id;
    const sql = "SELECT * FROM contacts WHERE id = ?";
    db.query(sql, [contactId], (err, result) => {
        if(err) {
            console.log(err);
            res.send('Error fetching contact');
        } else {
            res.render('contactedit', { contact: result[0], title: 'Edit Contact' });
        }
    });
});



// POST Update Contact
app.post('/contact/update/:id', (req, res) => {
    const contactId = req.params.id;
    const { name, email, message } = req.body;

    const sql = "UPDATE contacts SET name = ?, email = ?, message = ? WHERE id = ?";
    db.query(sql, [name, email, message, contactId], (err, result) => {
        if(err) {
            console.log(err);
            res.send('Error updating contact');
        } else {
            res.redirect('/contactlist'); // Redirect back to contact list
        }
    });
});




app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
