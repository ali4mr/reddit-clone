const ago = (hours) => new Date(Date.now() - hours * 3600000).toISOString();

const users = [
  { username: 'mizo', email: 'Mizo@test.com', password: 'crazy strong password', displayName: 'Mizo', bio: 'CAIE student at Ain Shams', avatar: '', createdAt: ago(900) },
  { username: 'sara', email: 'sara@test.com', password: '123456', displayName: 'Sara', bio: 'Frontend lover', avatar: '', createdAt: ago(700) },
  { username: 'omar', email: 'omar@test.com', password: '123456', displayName: 'Omar', bio: '', avatar: '', createdAt: ago(500) },
  { username: 'mariam', email: 'mariam@test.com', password: '123456', displayName: 'Mariam', bio: 'Gamer and coder', avatar: '', createdAt: ago(300) },
];

const communities = [
  {
    name: 'webdev',
    description: 'Everything about web development: HTML, CSS, JavaScript, React and Node.',
    topics: ['Programming', 'Technology'],
    type: 'public',
    icon: '',
    rules: [
      { title: 'Be respectful', description: 'No insults or personal attacks.' },
      { title: 'Stay on topic', description: 'Posts must be about web development.' },
    ],
    creator: 'mizo',
    members: ['mizo', 'sara', 'omar', 'mariam'],
    createdAt: ago(800),
  },
  {
    name: 'gaming',
    description: 'News, reviews and discussions about video games.',
    topics: ['Gaming'],
    type: 'public',
    icon: '',
    rules: [],
    creator: 'mariam',
    members: ['mariam', 'omar', 'mizo'],
    createdAt: ago(600),
  },
  {
    name: 'ainshams',
    description: 'For Ain Shams University students: courses, exams and campus life.',
    topics: ['Education'],
    type: 'public',
    icon: '',
    rules: [{ title: 'No cheating requests', description: 'Do not ask for exam answers.' }],
    creator: 'sara',
    members: ['sara', 'mizo'],
    createdAt: ago(400),
  },
  {
    name: 'announcements',
    description: 'Official announcements. Only moderators can post here.',
    topics: [],
    type: 'restricted',
    icon: '',
    rules: [],
    creator: 'mizo',
    members: ['mizo', 'sara'],
    createdAt: ago(350),
  },
];

const post = (id, community, author, title, body, hours, votes = {}) => ({
  id,
  title,
  body,
  author,
  community,
  votes,
  edited: false,
  summary: '',
  createdAt: ago(hours),
});

const posts = [
  post('p1', 'webdev', 'sara', 'useEffect finally clicked for me', 'The dependency array is just a list of things React watches. When one of them changes, the effect runs again.', 2, { mizo: 1, omar: 1, mariam: 1 }),
  post('p2', 'webdev', 'mizo', 'How do you split a MERN project between 6 people?', 'We are building a Feddit for our course. What is the best way to divide the work so everyone can explain their part?', 5, { sara: 1, omar: 1 }),
  post('p3', 'gaming', 'mariam', 'What are you playing this weekend?', 'I just finished my exams and want something relaxing. Suggestions?', 8, { omar: 1 }),
  post('p4', 'ainshams', 'sara', 'Web Development lab 8 tips', 'Remember to call express.json() before your routes, otherwise req.body will be undefined.', 10, { mizo: 1 }),
  post('p5', 'webdev', 'omar', 'CSS Flexbox vs Grid, when to use which?', 'Flexbox for one direction (a row or a column), Grid for two directions (rows and columns together).', 20, { mizo: 1, sara: -1 }),
  post('p6', 'gaming', 'omar', 'Best budget gaming mouse?', 'Looking for something under 1000 EGP.', 26),
  post('p7', 'announcements', 'mizo', 'Welcome to the Feddit!', 'This is Phase 1 of our Web Development project. All data here is fake demo data.', 30, { sara: 1, omar: 1, mariam: 1 }),
  post('p8', 'webdev', 'mariam', 'Why does my fetch return a Promise?', 'Because fetch is asynchronous. Use await inside an async function, or .then().', 40),
  post('p9', 'ainshams', 'mizo', 'Midterm schedule is out', 'Check the faculty page for the full schedule.', 50, { sara: 1 }),
  post('p10', 'gaming', 'mariam', 'Retro games are underrated', 'Some of the best game design is in old games.', 60, { mizo: -1 }),
  post('p11', 'webdev', 'sara', 'React Router: Link vs a tag', 'Link changes the page without reloading the whole app. An a tag reloads everything.', 70, { omar: 1 }),
  post('p12', 'webdev', 'omar', 'My first Express server', 'app.get, res.json and app.listen. That is all you need to start!', 90),
];

const comment = (id, postId, parentId, author, body, hours, votes = {}) => ({
  id,
  postId,
  parentId,
  author,
  body,
  edited: false,
  deleted: false,
  votes,
  createdAt: ago(hours),
});

const comments = [
  comment('c1', 'p1', null, 'mizo', 'Same here, it took me a while too.', 1.5, { sara: 1 }),
  comment('c2', 'p1', 'c1', 'sara', 'The React docs example with the timer helped a lot.', 1),
  comment('c3', 'p2', null, 'sara', 'Split by feature. Each person owns the backend and frontend of their part.', 4, { mizo: 1, omar: 1 }),
  comment('c4', 'p2', 'c3', 'mizo', 'That is what we did, thanks!', 3.5),
  comment('c5', 'p2', 'c4', 'omar', 'And everyone pushes their own part to GitHub.', 3),
  comment('c6', 'p3', null, 'omar', 'Try a cozy farming game.', 7),
  comment('c7', 'p5', null, 'mariam', 'Great explanation, thanks.', 18),
];

module.exports = { users, communities, posts, comments, sessions: {} };
