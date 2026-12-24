const bcrypt = require('bcryptjs');

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
     id            text PRIMARY KEY,
     username      text NOT NULL UNIQUE,
     name          text NOT NULL,
     role          text NOT NULL CHECK (role IN ('student', 'staff')),
     password_hash text NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS resources (
     id              text PRIMARY KEY,
     title           text NOT NULL,
     description     text NOT NULL,
     category        text NOT NULL,
     venue           text NOT NULL,
     starts_at       timestamptz NOT NULL,
     capacity        integer NOT NULL CHECK (capacity > 0),
     seats_available integer NOT NULL CHECK (seats_available BETWEEN 0 AND capacity)
   )`,
  `CREATE TABLE IF NOT EXISTS bookings (
     id          text PRIMARY KEY,
     resource_id text NOT NULL REFERENCES resources (id),
     student_id  text NOT NULL REFERENCES users (id),
     seats       integer NOT NULL CHECK (seats BETWEEN 1 AND 5),
     status      text NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
     created_at  timestamptz NOT NULL DEFAULT now(),
     updated_at  timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX IF NOT EXISTS bookings_student_idx ON bookings (student_id, created_at DESC)`,
];

const USERS = [
  ['usr_student1', 'student1', 'Student One', 'student'],
  ['usr_student2', 'student2', 'Student Two', 'student'],
  ['usr_staff1', 'staff1', 'Staff One', 'staff'],
];

// id, title, category, venue, start (Pakistan time), capacity, seats available, description
const EVENTS = [
  ['evt_201', 'Spring Orientation', 'Community', 'Main Hall', '2027-02-08T09:30:00+05:00', 200, 164,
    'Meet the department, collect your timetable and find out which societies are recruiting this semester.'],
  ['evt_202', 'Git and GitHub Clinic', 'Workshop', 'Lab 2, CS Block', '2027-02-11T14:00:00+05:00', 40, 17,
    'Bring a laptop. You will leave with a clean repository, a working SSH key and one merged pull request.'],
  ['evt_203', 'Inter-Department Debate Final', 'Community', 'Auditorium B', '2027-02-18T15:00:00+05:00', 120, 88,
    'Two teams, one motion, and a panel of three judges from the Humanities department.'],
  ['evt_204', 'Resume Review Morning', 'Career', 'Career Services Office', '2027-02-24T10:00:00+05:00', 12, 0,
    'One-to-one resume feedback from alumni recruiters. Fully reserved: cancelled seats go back on sale here.'],
  ['evt_205', 'Tech Talk: Real-Time Web', 'Talk', 'Auditorium A', '2027-03-04T10:00:00+05:00', 100, 61,
    'How live scoreboards, chat and shared documents stay in sync, from long polling to WebSockets.'],
  ['evt_206', 'AI Workshop', 'Workshop', 'Lab 3, CS Block', '2027-03-10T09:00:00+05:00', 30, 9,
    'Train a small image classifier from scratch, then find out where it fails and why.'],
  ['evt_207', 'Final Year Project Expo', 'Showcase', 'Main Hall', '2027-06-01T11:00:00+05:00', 60, 2,
    'Final year teams demo their projects to industry guests. Visitor seats are limited and almost gone.'],
  ['evt_208', 'Database Design Surgery', 'Workshop', 'Lab 1, CS Block', '2027-03-17T11:00:00+05:00', 25, 13,
    'Bring your ER diagram. We normalise it together, then look at the queries it has to answer.'],
  ['evt_209', 'Women in Computing Panel', 'Talk', 'Auditorium A', '2027-03-23T14:30:00+05:00', 100, 72,
    'Four engineers on first jobs, switching fields and asking for what you are worth.'],
  ['evt_210', 'Campus Hackathon', 'Showcase', 'Innovation Centre', '2027-04-03T09:00:00+05:00', 80, 34,
    'Twelve hours, teams of up to four, and one brief that is announced at the door.'],
  ['evt_211', 'Mock Interview Day', 'Career', 'Career Services Office', '2027-04-09T10:00:00+05:00', 20, 6,
    'A thirty-minute technical interview followed by fifteen minutes of honest feedback.'],
  ['evt_212', 'Secure Coding Lab', 'Workshop', 'Lab 3, CS Block', '2027-04-15T13:00:00+05:00', 30, 21,
    'Break a deliberately vulnerable web app, then patch every hole you found.'],
  ['evt_213', 'Photography Walk', 'Community', 'Library Steps', '2027-04-21T16:30:00+05:00', 15, 4,
    'A slow evening loop of the campus with the Media Society. Phone cameras are welcome.'],
  ['evt_214', 'Internship Fair', 'Career', 'Sports Complex', '2027-05-05T10:00:00+05:00', 300, 243,
    'More than thirty employers hiring for the summer. Carry printed resumes.'],
];

async function applySchema(client) {
  for (const statement of SCHEMA) await client.query(statement);
}

// Safe to run repeatedly: existing rows, and the seats already booked, are left alone.
async function seed(client) {
  const passwordHash = bcrypt.hashSync('pass1234', 10);
  for (const user of USERS) {
    await client.query(
      `INSERT INTO users (id, username, name, role, password_hash)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
      [...user, passwordHash],
    );
  }
  for (const event of EVENTS) {
    await client.query(
      `INSERT INTO resources (id, title, category, venue, starts_at, capacity, seats_available, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
      event,
    );
  }
}

async function reset(client) {
  await client.query('DROP TABLE IF EXISTS bookings');
  await client.query('DROP TABLE IF EXISTS resources');
  await client.query('DROP TABLE IF EXISTS users');
}

module.exports = { applySchema, seed, reset };
