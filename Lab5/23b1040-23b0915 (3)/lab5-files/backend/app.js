const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const cors = require('cors');
const bcrypt = require('bcrypt');
const db = require('./db');
const { ADDRGETNETWORKPARAMS } = require('node:dns');

const app = express();
const port = 4000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

// do the db connection as done in the previous lab

// CORS
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// Session
app.use(session({
  secret: "expense_splitter_secret",
  resave: false,
  saveUninitialized: true,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 }, // 1 day
}));

(async () => {
  try {
    const client = await db.connect();
    await client.query('SELECT 1');
    client.release();
    console.log('✅ Database connected successfully');
  } catch (err) {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  }
})();
// TODO: Implement authentication middleware
// Redirect unauthenticated users to the login page with respective status code
function checkAuth(req, res, next) {
  // TODO
  if (req.session && req.session.user_id) {
    next();
  } else {
    // User is not authenticated
    res.status(401).json({
      message: "Unauthorized"
    });
  }
}

// TODO: Implement balance update logic
// This function will be used to update balances 
// while adding expenses and settlements
async function updateBalance(client, payerId, debtorId, amount) {
  // TODO
  await client.query(`insert into balance (user_id, other_user_id, amount) values ($1, $2, $3) on conflict (user_id, other_user_id) do update set amount = balance.amount + $3`,[payerId, debtorId, amount]);
}

// ---------------- AUTH ROUTES ----------------

// TODO: Implement user signup logic
// return JSON object with the following fields: {username, password, email}
// use correct status codes and messages mentioned in the lab document
app.post('/signup', async (req, res) => {
  // TODO
  const username = req.body.username;
  const email = req.body.email;
  const password = req.body.password
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const hashed_password = await bcrypt.hash(password, 10);
    const result = await client.query(`insert into users (username, email, password_hash) values ($1, $2, $3) returning user_id, username`, [username, email, hashed_password]);
    await client.query('COMMIT');
    res.status(201).json({user_id: result.rows[0].user_id, username: result.rows[0].username});
  }
  catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({message: "Server error",});
  }
  finally {
    client.release();
  }
});

// TODO: Implement user login logic
app.post('/login', async (req, res) => {
  // TODO
  const username = req.body.username;
  const password = req.body.password;
  const search_user = await db.query('select user_id, username, password_hash from users where username = $1',[username]);
  if (search_user.rows.length == 0) {
    return res.status(404).json({message: "User Not Found"});
  }
  const user = search_user.rows[0];
  const compare_password = await bcrypt.compare(password, user.password_hash);
  if (!compare_password) {
    return res.status(401).json({message: "Invalid credentials",});
  }
  req.session.user_id = user.user_id;
  req.session.username = user.username;
  return res.status(200).json({message: "Login successful", user: {user_id: user.user_id, username: user.username}});
});

// TODO: Check if user is logged in
app.get('/isLoggedIn', (req, res) => {
  // TODO
  if (req.session.user_id) {
    return res.status(200).json({
      loggedIn: true,
      user: {
        user_id: req.session.user_id,
        username: req.session.username
      }
    });
  } else {
    return res.status(200).json({
      loggedIn: false
    });
  }
});

// TODO: Implement logout functionality
app.post('/logout', (req, res) => {
  // TODO
  req.session.destroy(err => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Logout failed"
      });
    }

    res.clearCookie('connect.sid'); 
    return res.status(200).json({
      message: "Logged out"
    });
  });
});

// ---------------- FRIENDS ROUTES ----------------

// TODO: Search users by username (excluding current user)
app.get('/users/search', checkAuth, async (req, res) => {
  // TODO
  const user_id = req.session.user_id;
  const query = req.query.q;
  if (!query) {
    return res.status(200).json([]);
  }

  try {
    const result = await db.query(`select user_id, username from users where username ilike $1 and user_id != $2`,[`%${query}%`, user_id]);
    res.status(200).json(result.rows);
  } 
  catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// TODO: Add a friend (bidirectional)
app.post('/friends/add', checkAuth, async (req, res) => {
  // TODO
  const user_id = req.session.user_id;
  const friend_id = req.body.friend_id;
  if (!friend_id) {
    return res.status(400).json({ message: "friend_id required" });
  }
  const client = await db.connect();

  try {
    await client.query('begin');
    await client.query(`insert into friend (user_id, friend_id) values ($1, $2) on conflict do nothing`,[user_id, friend_id]);
    await client.query(`insert into friend (user_id, friend_id) values ($1, $2) on conflict do nothing`,[friend_id, user_id]);
    await client.query('commit');
    res.status(200).json({ message: "Friend added" });
  }
  catch (err) {
    await client.query('rollback');
    console.error(err);
    res.status(500).json({ message: "Failed to add friend" });
  } 
  finally {
    client.release();
  }
});

// TODO: Fetch friend list of logged-in user
app.get('/friends', checkAuth, async (req, res) => {
  // TODO
  const user_id = req.session.user_id;
  try {
    const result = await db.query(`select u.user_id, u.username from friend f join users u on f.friend_id = u.user_id where f.user_id = $1`,[user_id]);
    res.status(200).json(result.rows);
  } 
  catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch friends" });
  }
});

// ---------------- GROUP ROUTES ----------------

// TODO: Create a new group and add members
app.post('/groups', checkAuth, async (req, res) => {
  // TODO
  const name = req.body.name;
  const member_ids = req.body.member_ids;
  const creator_id = req.session.user_id;
  const client = await db.connect();

  try {
    await client.query('begin');
    const create_group = await client.query('insert into groups (name, created_by) values ($1,$2) returning group_id',[name, creator_id]);
    const group_id = create_group.rows[0].group_id;
    await client.query('insert into groupmember (group_id, user_id) values ($1, $2)',[group_id, creator_id]);
    for (const member_id of member_ids) {
      await client.query('insert into groupmember (group_id, user_id) values ($1, $2)',[group_id, member_id]);
    }
    await client.query('commit');
    res.status(200).json({message : "Group Created", group_id : group_id});
  }
  catch (err) {
    await client.query('rollback');
    console.error(err);
    res.status(500).json({message : "Failed"});
  }
  finally {
    client.release();
  }
});

// TODO: Fetch all groups of logged-in user
app.get('/groups', checkAuth, async (req, res) => {
  // TODO
  const user_id = req.session.user_id;
  try {
    const select_users_geoups = await db.query(`select g.group_id, g.name from groups g join groupmember gm on g.group_id = gm.group_id where gm.user_id = $1`,[user_id]);
    res.status(200).json(select_users_geoups.rows);
  } 
  catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch groups" });
  }
});

// TODO: Fetch group details and members
app.get('/groups/:id', checkAuth, async (req, res) => {
  // TODO
  const group_id = req.params.id;
  const user_id = req.session.user_id;
  try {
    const search_group = await db.query(`select g.group_id, g.name, g.created_by from groups g join groupmember gm on g.group_id = gm.group_id where g.group_id = $1 and gm.user_id = $2`,[group_id, user_id]);
    if (search_group.rows.length === 0) {
      return res.status(404).json({ message: "Group not found" });
    }
    const group = search_group.rows[0];
    const membersResult = await db.query(`select u.user_id, u.username from groupmember gm join users u on gm.user_id = u.user_id where gm.group_id = $1`,[group_id]);
    res.status(200).json({group: group, members: membersResult.rows,});
  } 
  catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch group details" });
  }
});

// ---------------- EXPENSE ROUTES ----------------

// TODO: Add an expense, splits, and update balances
app.post('/expenses', checkAuth, async (req, res) => {
  // TODO
  const { group_id, description, amount, paid_by, splits } = req.body;
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const add_expense = await client.query('insert into expense (group_id, paid_by, amount, description) values ($1,$2,$3,$4) returning expense_id',[group_id, paid_by, amount, description]);
    const expense_id = add_expense.rows[0].expense_id;
    for (const split of splits) {
      await client.query('insert into expensesplit (expense_id, user_id, share_amount) values ($1,$2,$3)',[expense_id, split.user_id, split.share_amount]);
    }
    for (const split of splits) {
      if (split.user_id !== paid_by) {
        const share = parseFloat(split.share_amount);
        await updateBalance(client, paid_by, split.user_id, share);
        await updateBalance(client, split.user_id, paid_by, -share);
      }
    }
    await client.query('commit');
    res.status(200).json({ message: "Expense added" });
  }
  catch (err) {
    await client.query('rollback');
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
  finally {
    client.release();
  }
});

// TODO: Fetch expenses of a group
app.get('/groups/:id/expenses', checkAuth, async (req, res) => {
  // TODO
  const group_id = req.params.id;

  try {
    const result = await db.query(`select e.expense_id, e.amount, e.description, u.username as paid_by_name, e.created_at from expense e join users u on e.paid_by = u.user_id where e.group_id = $1 order by e.created_at desc`,[group_id]);
    res.status(200).json(result.rows);
  } 
  catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed" });
  }
});

// ---------------- SETTLEMENT ROUTES ----------------

// TODO: Settle balance between two users
app.post('/settle', checkAuth, async (req, res) => {
  // TODO
  // 1. Record settlement
  // 2. Update Balance
    // from_user (Debtor) PAYS to_user (Creditor).
    // to_user's claim on from_user REDUCES. ('amount' in updateBalance is logic for INCREASE).
    // So we pass NEGATIVE amount to updateBalance(Creditor, Debtor, -amount).
    const from_user = req.session.user_id;
    const to_user = req.body.to_user;
    const amount = req.body.amount;
    const client = await db.connect();
    try {
      await client.query('begin');
      await client.query('insert into settlement (from_user,to_user,amount) values ($1,$2,$3)',[from_user, to_user, amount]);
      await updateBalance(client,to_user,from_user,-amount);
      await updateBalance(client,from_user,to_user,amount);
      await client.query('commit');
      res.status(200).json({message: "Settled up successfully"});
    }
    catch (err) {
      await client.query('rollback');
      console.error(err);
      res.status(500).json({ message: "Failed to settle" });
    }
    finally {
      client.release();
    }
});

// TODO: Fetch balances of logged-in user
app.get('/balances', checkAuth, async (req, res) => {
  // TODO
  const userId = req.session.user_id;
  const client = await db.connect();

  try {
    const result = await client.query(`select b.other_user_id as user_id, u.username, b.amount as balance from balance b join users u ON b.other_user_id = u.user_id where b.user_id = $1 and b.amount <> 0`,[userId]);
    res.status(200).json(result.rows);
  } 
  catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } 
  finally {
    client.release();
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});





 