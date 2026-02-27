const initial = [
    { id: 1, title: "The Gatsby", auth: "Fitzgerald", cat: "Fiction", status: "Available" },
    { id: 2, title: "Physics 101", auth: "Hawking", cat: "Science", status: "Available" },
    { id: 3, title: "World History", auth: "Sun Tzu", cat: "History", status: "Available" },
    { id: 4, title: "1984", auth: "Orwell", cat: "Fiction", status: "Available" }
];
let user = JSON.parse(localStorage.getItem('user'));
let books = JSON.parse(localStorage.getItem('books')) || initial;
let issued = JSON.parse(localStorage.getItem('issued')) || [];

function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id === 'books') renderBooks();
    if (id === 'issued') renderIssued();
    window.scrollTo(0, 0);
}

function updateNav() {
    let auth = !!user;
    document.getElementById('login-link').style.display = auth ? 'none' : 'block';
    document.getElementById('signup-link').style.display = auth ? 'none' : 'block';
    document.getElementById('logout-link').style.display = auth ? 'block' : 'none';
    document.getElementById('issued-link').style.display = auth ? 'block' : 'none';
}

document.getElementById('signup-form').onsubmit = (e) => {
    e.preventDefault();
    let email = document.getElementById('s-email').value;
    let pass = document.getElementById('s-pass').value;
    let users = JSON.parse(localStorage.getItem('users')) || [];
    users.push({ email, pass });
    localStorage.setItem('users', JSON.stringify(users));
    alert("Signup Success!"); showPage('login');
};

document.getElementById('login-form').onsubmit = (e) => {
    e.preventDefault();
    let u = document.getElementById('l-email').value;
    let p = document.getElementById('l-pass').value;
    let users = JSON.parse(localStorage.getItem('users')) || [];
    let found = users.find(x => x.email === u && x.pass === p);
    if (found) { user = found; localStorage.setItem('user', JSON.stringify(user)); updateNav(); showPage('home'); }
    else alert("Login Failed!");
};

function logout() { user = null; localStorage.removeItem('user'); updateNav(); showPage('home'); }

function renderBooks() {
    let list = document.getElementById('book-list');
    let q = document.getElementById('search-bar').value.toLowerCase();
    let f = document.getElementById('cat-filter').value;
    list.innerHTML = '';
    books.filter(b => (b.title.toLowerCase().includes(q) || b.auth.toLowerCase().includes(q)) && (f === 'all' || b.cat === f))
        .forEach(b => {
            let div = document.createElement('div');
            div.className = 'card';
            div.innerHTML = `<h3>${b.title}</h3><p>${b.auth}</p><p>${b.cat}</p><p class="status ${b.status}">${b.status}</p>
            <button onclick="issue(${b.id})" ${b.status !== 'Available' || !user ? 'disabled' : ''}>${!user ? 'Login to Issue' : 'Issue'}</button>`;
            list.appendChild(div);
        });
}

function issue(id) {
    let b = books.find(x => x.id === id);
    b.status = 'Issued';
    issued.push({ ...b, user: user.email, date: new Date().toLocaleDateString() });
    save(); renderBooks();
}

function renderIssued() {
    let list = document.getElementById('issued-list');
    list.innerHTML = '';
    let my = issued.filter(x => x.user === user.email);
    if (!my.length) list.innerHTML = "No books issued.";
    my.forEach(b => {
        let div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `<h3>${b.title}</h3><p>Issued: ${b.date}</p><button onclick="ret(${b.id})">Return</button>`;
        list.appendChild(div);
    });
}

function ret(id) {
    books.find(x => x.id === id).status = 'Available';
    issued = issued.filter(x => x.id !== id);
    save(); renderIssued();
}

function save() {
    localStorage.setItem('books', JSON.stringify(books));
    localStorage.setItem('issued', JSON.stringify(issued));
}

updateNav();
if (!localStorage.getItem('books')) save();
renderBooks();
