const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const { Pool } = require('pg');
require('dotenv').config();

// Global variable to store database credentials
let dbConfig = null;
let pool = null;

const app = express();
const port = 3000;

// Check for environment variables
if (process.env.DB_HOST && process.env.DB_PORT && process.env.DB_NAME && process.env.DB_USER && process.env.DB_PASSWORD) {
    dbConfig = {
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    };
    pool = new Pool(dbConfig);
    console.log("Database configured via environment variables.");
}

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public')); // For CSS/Images if needed
app.set('view engine', 'ejs');

app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true,
}));

function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    }
    else {
        res.redirect('/login');
    }
}

function isInstructor(req, res, next) {
    // TODO: Implement check for instructor role
    if (req.session.user && req.session.user.role === 'instructor') {
        return next();
    }
    return res.redirect('/login');
}

// Function to get or initialize the pool
function getPool() {
    if (!pool && dbConfig) {
        pool = new Pool(dbConfig);
    }
    return pool;
}

// Route to serve the credentials form
// Route to serve the credentials form - DEPRECATED
// app.get('/', (req, res) => {
//     if (dbConfig) {
//         res.redirect('/login');
//     } else {
//         res.render('credentials');
//     }
// });

app.get('/', (req, res) => {
    res.redirect('/login');
});

// Route to handle credentials submission - DEPRECATED
// app.post('/set-credentials', (req, res) => {
//     ...
// });


app.get('/login', (req, res) => {
    res.render('login',{error : req.query.error || null, success : req.query.success || null, warning : req.query.warning || null});
});

// TODO: Implement user login logic
// 1. Check credentials in Users table
// 2. Set session user
// 3. Redirect to appropriate dashboard based on role
app.post('/login', async (req, res) => {
    let  username = req.body.username;
    let password = req.body.password;
    let pool = getPool();
    let query_result = await pool.query('select * from users where username = $1', [username]);
    if (query_result.rows.length == 0) {
        return res.redirect('/login?error=Invalid Username');
    }
    if (query_result.rows[0].password !== password) {
        return res.redirect('/login?error=Invalid Password');
    }
    req.session.user= {user_id : query_result.rows[0].user_id, role : query_result.rows[0].role, full_name : query_result.rows[0].full_name};
    if (query_result.rows[0].role === 'student') return res.redirect('/student/dashboard');
    else if (query_result.rows[0].role === 'instructor') return res.redirect('/instructor/dashboard');
    else return res.redirect('/login?error=Invalid Role');
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});


// TODO: Render student dashboard
// 1. Fetch registered courses for the student
// 2. Fetch all available courses (exclude registered ones)
// 3. Calculate total credits
app.get('/student/dashboard', isAuthenticated, async (req, res) => {
    let student_id = req.session.user.user_id;
    let pool = getPool();
    let registered_courses_result = await pool.query('select r.course_id, c.course_name, c.credits, c.slot from registrations r join courses c on r.course_id = c.course_id where r.student_id = $1', [student_id]);
    let registered_courses = registered_courses_result.rows;
    let available_courses_result = await pool.query('select course_id, course_name, credits, slot, instructor_id, capacity from courses');
    let available_courses = available_courses_result.rows;
    return res.render('student_dashboard', {registered_courses, available_courses, student_name : req.session.user.full_name, error : req.query.error || null, success : req.query.success || null, warning : req.query.warning || null});
});

// TODO: Implement registration logic
// 1. Check if course exists
// 2. Check for Slot Clash (Cannot register for same slot twice)
// 3. Check Credit Limit (Max 24 credits)
// 4. Check Course Capacity (Optional)
// 5. Insert into Registrations table
app.post('/student/register', isAuthenticated, async (req, res) => {
    let student_id = req.session.user.user_id;
    let course_id = req.body.course_id;
    let pool = getPool();
    let course_info_result = await pool.query('select course_id, course_name, slot, credits from courses where course_id = $1',[course_id]);
    let course_info = course_info_result.rows[0];
    let registered_courses_result = await pool.query('select * from registrations where course_id = $1 and student_id = $2', [course_id, student_id]);
    if (registered_courses_result.rows.length !== 0) return res.redirect('/student/dashboard?error=Already registered for this course');
    let slot_clash_check_result = await pool.query('select * from registrations r join courses c on r.course_id = c.course_id where r.student_id = $1 and c.slot = $2', [student_id, course_info.slot]);
    if (slot_clash_check_result.rows.length !== 0) return res.redirect('/student/dashboard?error=Slot clash detected');
    let credits_result = await pool.query('select coalesce(sum(c.credits),0) as tot_credits from registrations r join courses c on r.course_id = c.course_id where r.student_id = $1', [student_id]);
    let curr_credits = Number(credits_result.rows[0].tot_credits) + Number(course_info.credits);
    if (curr_credits > 24) return res.redirect('/student/dashboard?error=Credit limit exceeded');
    await pool.query('insert into registrations (student_id, course_id) values ($1,$2)', [student_id, course_id]);
    return res.redirect('/student/dashboard?success=Course registered successfully');
});

// TODO: Implement drop logic
// 1. Delete from Registrations table
app.post('/student/drop', isAuthenticated, async (req, res) => {
    let course_id = req.body.course_id;
    let student_id =  req.session.user.user_id;
    let pool =  getPool();
    await pool.query('delete from registrations where student_id = $1 and course_id = $2', [student_id, course_id]);
    return res.redirect('/student/dashboard?success=Course Dropped Successfully');
});


// TODO: Render instructor dashboard
// 1. Fetch courses taught by this instructor
app.get('/instructor/dashboard', isAuthenticated, isInstructor, async (req, res) => {
    let instructor_id = req.session.user.user_id;
    let pool = getPool();
    let courses_teaching_result = await pool.query('select course_id, course_name, credits, slot from courses where instructor_id = $1', [instructor_id]);
    res.render('instructor_dashboard', {courses : courses_teaching_result.rows, error : req.query.error || null, success : req.query.success || null,  warning : req.query.warning || null});
});

// TODO: Show students enrolled in a specific course
// 1. Verify instructor owns the course
// 2. Fetch enrolled students
app.get('/instructor/course/:id', isAuthenticated, isInstructor, async (req, res) => {
    let course_id = req.params.id;
    let instructor_id = req.session.user.user_id;
    let pool = getPool();
    let course_result = await pool.query('select course_id, course_name from courses where course_id = $1 and instructor_id = $2',[course_id, instructor_id]);
    let course = course_result.rows[0];
    let students_result = await pool.query('select u.user_id, u.username from users u join registrations r on u.user_id = r.student_id where r.course_id = $1',[course_id]);
    res.render('instructor_course', {course, students : students_result.rows, error : req.query.error || null, success : req.query.success || null, warning : req.query.warning || null});
});


// TODO: Implement manual student addition
// 1. Check if student exists
// 2. Check if already enrolled
// 3. Check Credit Limit (If exceeded, allow but show WARNING)
// 4. Insert into Registrations
app.post('/instructor/add-student', isAuthenticated, isInstructor, async (req, res) => {
    let course_id = req.body.course_id;
    let username = req.body.username;
    let instructor_id = req.session.user.user_id;
    let pool = getPool();
    let course_result = await pool.query('select credits from courses where course_id = $1 and instructor_id = $2',[course_id, instructor_id]);
    if (course_result.rows.length === 0) return res.redirect('/instructor/dashboard?error=Unauthorized');
    let course_credits = course_result.rows[0].credits;
    let student_result = await pool.query('select user_id from users where username = $1 and role = $2', [username, 'student']);
    if (student_result.rows.length === 0) return res.redirect(`/instructor/course/${course_id}?error=Student not found`);
    let student_id = student_result.rows[0].user_id;
    let already_registered = await pool.query('select * from registrations where student_id = $1 and course_id = $2',[student_id, course_id]);
    if (already_registered.rows.length !== 0) return res.redirect(`/instructor/course/${course_id}?error=Student already enrolled`);
    let credits_result = await pool.query(`select coalesce(sum(c.credits), 0) as tot_credits from registrations r join courses c on r.course_id = c.course_id where r.student_id = $1`, [student_id]);
    let current_credits = Number(credits_result.rows[0].tot_credits);
    let new_total = current_credits + Number(course_credits);
    await pool.query('insert into registrations (student_id, course_id) values ($1, $2)',[student_id, course_id]);
    if (new_total > 24) {
        return res.redirect( `/instructor/course/${course_id}?warning=Student added, but credit limit exceeded`);
    }
    return res.redirect(`/instructor/course/${course_id}?success=Student added successfully`);
});


// TODO: Implement student removal
// 1. Delete from Registrations
app.post('/instructor/remove-student', isAuthenticated, isInstructor, async (req, res) => {
    let course_id = req.body.course_id;
    let student_id =  req.body.student_id;
    let pool =  getPool();
    await pool.query('delete from registrations where student_id = $1 and course_id = $2', [student_id, course_id]);
    return res.redirect(`/instructor/course/${course_id}?success=Student removed successfully`);
});


app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
