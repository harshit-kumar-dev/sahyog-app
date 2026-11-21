const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: __dirname + '/../../.env' });

const User = require('../models/User');
const Skill = require('../models/Skill');
const UserSkill = require('../models/UserSkill');
const Workshop = require('../models/Workshop');
const Challenge = require('../models/Challenge');
const CreditTransaction = require('../models/CreditTransaction');
const Session = require('../models/Session');
const LearningRequest = require('../models/LearningRequest');

const initialSkills = [
  // Technology
  { name: 'React Native', category: 'Technology', description: 'Cross-platform mobile app development with React.' },
  { name: 'Python', category: 'Technology', description: 'General purpose programming, scripting, and backend.' },
  { name: 'C++', category: 'Technology', description: 'Systems programming, competitive programming, and DSA.' },
  { name: 'Data Structures & Algorithms', category: 'Technology', description: 'Trees, graphs, dynamic programming, and interview prep.' },
  { name: 'Web Development (MERN)', category: 'Technology', description: 'MongoDB, Express, React, and Node.js full-stack.' },
  { name: 'Machine Learning', category: 'Technology', description: 'Supervised, unsupervised models, pandas, and scikit-learn.' },
  { name: 'Git & GitHub', category: 'Technology', description: 'Version control, branching, PRs, and collaborative coding.' },
  { name: 'SQL & Database Design', category: 'Technology', description: 'Relational databases, queries, and optimization.' },

  // Design
  { name: 'UI/UX Design', category: 'Design', description: 'User-centered interfaces, wireframing, and user research.' },
  { name: 'Figma', category: 'Design', description: 'Component design systems, prototyping, and auto-layout.' },
  { name: 'Graphic Design', category: 'Design', description: 'Branding, visual hierarchy, posters, and typography.' },
  { name: 'Canva', category: 'Design', description: 'Quick social media banners, pitch decks, and presentations.' },

  // Communication
  { name: 'Public Speaking', category: 'Communication', description: 'Overcoming stage fear, vocal variety, and storytelling.' },
  { name: 'Interview Preparation', category: 'Communication', description: 'HR rounds, behavioral questions, and mock interviews.' },
  { name: 'English Speaking', category: 'Communication', description: 'Daily conversational fluency and confidence building.' },
  { name: 'Group Discussion (GD)', category: 'Communication', description: 'Structuring points, counter-arguments, and body language.' },

  // Content Creation
  { name: 'Photography', category: 'Content Creation', description: 'Camera composition, exposure triangle, and mobile photography.' },
  { name: 'Video Editing (Premiere / CapCut)', category: 'Content Creation', description: 'Reels, pacing, color grading, and audio syncing.' },
  { name: 'Content Writing', category: 'Content Creation', description: 'Blogs, technical writing, and engaging newsletters.' },

  // Academics
  { name: 'Engineering Mathematics', category: 'Academics', description: 'Calculus, linear algebra, and differential equations.' },
  { name: 'Operating Systems', category: 'Academics', description: 'Processes, threads, CPU scheduling, and memory management.' },
  { name: 'Computer Networks', category: 'Academics', description: 'OSI layers, TCP/IP, sockets, and network security.' },

  // Other
  { name: 'Entrepreneurship & Pitching', category: 'Other', description: 'Startup ideation, business models, and investor pitches.' },
  { name: 'Guitar Basics', category: 'Other', description: 'Chords, strumming patterns, and acoustic song playing.' },
];

const sampleUsers = [
  {
    name: 'Harshit Kumar',
    email: 'harshit@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Faculty of Engineering & Technology',
    bio: 'React Native & Full-Stack developer. Love building mobile apps and helping fellow students break into tech!',
    credits: 8,
    sessionsTaughtCount: 5,
    sessionsLearnedCount: 2,
    availability: 'Evenings after 5 PM, Weekends anytime',
    coordinates: [72.5310, 23.2380],
  },
  {
    name: 'Ananya Sharma',
    email: 'ananya@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Design & Multimedia Wing',
    bio: 'UI/UX enthusiast & Figma wizard. Let me teach you design fundamentals or wireframing!',
    credits: 6,
    sessionsTaughtCount: 4,
    sessionsLearnedCount: 1,
    availability: 'Mon, Wed, Fri 4-7 PM',
    coordinates: [72.5325, 23.2395],
  },
  {
    name: 'Rohan Gupta',
    email: 'rohan@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Computer Science Department',
    bio: 'Competitive programmer & DSA mentor. 4-star on CodeChef. Happy to guide on DP, Graphs, and Trees.',
    credits: 10,
    sessionsTaughtCount: 9,
    sessionsLearnedCount: 3,
    availability: 'Daily 7-9 PM',
    coordinates: [72.5305, 23.2375],
  },
  {
    name: 'Priya Verma',
    email: 'priya@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'AI & Data Science Block',
    bio: 'Machine Learning researcher and Python developer. Passionate about data visualization and AI.',
    credits: 7,
    sessionsTaughtCount: 3,
    sessionsLearnedCount: 2,
    availability: 'Saturday & Sunday mornings',
    coordinates: [72.5318, 23.2388],
  },
  {
    name: 'Aditya Mehta',
    email: 'aditya@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Management & Humanities Wing',
    bio: 'Debating champion, toastmasters speaker. Can help you crack interviews and speak on stage without fear.',
    credits: 9,
    sessionsTaughtCount: 6,
    sessionsLearnedCount: 1,
    availability: 'Tuesday & Thursday 5-7 PM',
    coordinates: [72.5330, 23.2401],
  },
];

const sampleWorkshops = [
  {
    title: 'Zero to Hero in React Native Components',
    description: 'Hands-on session building real-world mobile app components, flexbox layout, and custom hooks.',
    category: 'Technology',
    timeString: '3:30 PM - 5:30 PM',
    location: 'FET Computer Lab 3, Swaminarayan University, Gandhinagar',
    maxParticipants: 35,
    daysAhead: 2,
  },
  {
    title: 'Figma Mastery: From Idea to Interactive Prototype',
    description: 'Learn modern UI/UX design: responsive auto-layout, design tokens, and clickable prototype testing.',
    category: 'Design',
    timeString: '4:00 PM - 6:00 PM',
    location: 'Design & Multimedia Studio, Swaminarayan University',
    maxParticipants: 25,
    daysAhead: 4,
  },
  {
    title: 'Cracking DSA: Mastering Trees & Dynamic Programming',
    description: 'Live whiteboard problem breakdown and patterns for upcoming campus placement tests.',
    category: 'Technology',
    timeString: '5:00 PM - 7:00 PM',
    location: 'Central Seminar Hall 1, Swaminarayan University',
    maxParticipants: 50,
    daysAhead: 6,
  },
  {
    title: 'Stage Presence & Overcoming Public Speaking Anxiety',
    description: 'Interactive session with vocal drills, body posture exercises, and impromptu speaking practice.',
    category: 'Communication',
    timeString: '4:30 PM - 6:00 PM',
    location: 'Main Auditorium, Swaminarayan University, Gandhinagar',
    maxParticipants: 40,
    daysAhead: 5,
  },
];

const sampleChallenges = [
  {
    title: 'Build a Clean Mobile Calculator UI',
    description: 'Create a responsive React Native or Figma calculator layout adhering to the Sahyog orange/white design system.',
    category: 'Technology',
    difficulty: 'Beginner',
    instructions: 'Include buttons for 0-9, basic arithmetic (+, -, *, /), and a clear screen. Upload your GitHub link or Figma link.',
    deadline: 'This Sunday',
    rewardCredits: 2,
  },
  {
    title: 'Campus Photography: Golden Hour Geometry',
    description: 'Capture architectural leading lines or candid student interactions during sunset on campus.',
    category: 'Content Creation',
    difficulty: 'Beginner',
    instructions: 'Submit a high-resolution photo with a short 2-sentence note explaining the composition technique used.',
    deadline: 'In 3 days',
    rewardCredits: 1,
  },
  {
    title: 'Explain "Merge Sort vs Quick Sort" to a 10-Year Old',
    description: 'Write an intuitive analogy or record a 1-minute audio/text summary explaining sorting algorithms.',
    category: 'Academics',
    difficulty: 'Intermediate',
    instructions: 'Avoid pure code; focus on clear communication and relatable everyday real-life examples.',
    deadline: 'Next Friday',
    rewardCredits: 2,
  },
];

async function seed() {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sahyog';
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB for seeding...');

  // Clear existing collections for a clean, consistent seed
  await User.deleteMany({});
  await Skill.deleteMany({});
  await UserSkill.deleteMany({});
  await Workshop.deleteMany({});
  await Challenge.deleteMany({});
  await CreditTransaction.deleteMany({});
  await Session.deleteMany({});
  await LearningRequest.deleteMany({});

  console.log('Cleared existing data.');

  // 1. Insert Skills
  const insertedSkills = await Skill.insertMany(initialSkills);
  console.log(`Seeded ${insertedSkills.length} skills.`);

  // 2. Insert Users
  const userDocs = [];
  for (const u of sampleUsers) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(u.password, salt);
    const user = await User.create({
      name: u.name,
      email: u.email,
      passwordHash,
      gender: u.gender || 'unspecified',
      college: u.college,
      campus: u.campus,
      bio: u.bio,
      credits: u.credits,
      sessionsTaughtCount: u.sessionsTaughtCount,
      sessionsLearnedCount: u.sessionsLearnedCount,
      availability: u.availability,
      location: {
        type: 'Point',
        coordinates: u.coordinates,
      },
    });

    await CreditTransaction.create({
      userId: user._id,
      amount: u.credits,
      type: 'INITIAL_BONUS',
      description: 'Initial campus learning credits balance.',
    });

    userDocs.push(user);
  }
  console.log(`Seeded ${userDocs.length} users.`);

  // 3. Link User Skills (Teach & Learn)
  const getSkill = (name) => insertedSkills.find((s) => s.name === name);

  // Harshit teaches React Native & Web Dev; wants to learn UI/UX & Public Speaking
  await UserSkill.create([
    { userId: userDocs[0]._id, skillId: getSkill('React Native')._id, type: 'TEACH', proficiency: 'Advanced', description: '3 years of React Native & Expo app development experience.' },
    { userId: userDocs[0]._id, skillId: getSkill('Web Development (MERN)')._id, type: 'TEACH', proficiency: 'Advanced', description: 'Built multiple fullstack products with MongoDB and Express.' },
    { userId: userDocs[0]._id, skillId: getSkill('UI/UX Design')._id, type: 'LEARN', proficiency: 'Beginner', description: 'Looking to polish my visual hierarchy and mobile UI design.' },
    { userId: userDocs[0]._id, skillId: getSkill('Public Speaking')._id, type: 'LEARN', proficiency: 'Beginner', description: 'Want to overcome stage fear for project presentations.' },
  ]);

  // Ananya teaches UI/UX Design & Figma; wants to learn React Native
  await UserSkill.create([
    { userId: userDocs[1]._id, skillId: getSkill('UI/UX Design')._id, type: 'TEACH', proficiency: 'Advanced', description: 'Led UI designs for 4 campus hackathons. Let us make beautiful interfaces!' },
    { userId: userDocs[1]._id, skillId: getSkill('Figma')._id, type: 'TEACH', proficiency: 'Advanced', description: 'Auto-layout, design tokens, interactive component variants.' },
    { userId: userDocs[1]._id, skillId: getSkill('React Native')._id, type: 'LEARN', proficiency: 'Beginner', description: 'Want to turn my Figma designs into functional mobile apps.' },
  ]);

  // Rohan teaches C++ & DSA; wants to learn Machine Learning
  await UserSkill.create([
    { userId: userDocs[2]._id, skillId: getSkill('Data Structures & Algorithms')._id, type: 'TEACH', proficiency: 'Advanced', description: 'Candidate Master on Codeforces. Graph algorithms and DP expert.' },
    { userId: userDocs[2]._id, skillId: getSkill('C++')._id, type: 'TEACH', proficiency: 'Advanced', description: 'STL, memory pointers, and OOP mastery.' },
    { userId: userDocs[2]._id, skillId: getSkill('Machine Learning')._id, type: 'LEARN', proficiency: 'Beginner', description: 'Want to understand ML models and neural nets.' },
  ]);

  // Priya teaches Machine Learning & Python; wants to learn Git & GitHub
  await UserSkill.create([
    { userId: userDocs[3]._id, skillId: getSkill('Machine Learning')._id, type: 'TEACH', proficiency: 'Intermediate', description: 'Supervised classification, regression, and data cleanup.' },
    { userId: userDocs[3]._id, skillId: getSkill('Python')._id, type: 'TEACH', proficiency: 'Advanced', description: 'NumPy, Pandas, automation scripts, and Flask APIs.' },
    { userId: userDocs[3]._id, skillId: getSkill('Git & GitHub')._id, type: 'LEARN', proficiency: 'Beginner', description: 'Want to master Git pull requests and team merge conflicts.' },
  ]);

  // Aditya teaches Public Speaking & Interview Prep; wants to learn Python
  await UserSkill.create([
    { userId: userDocs[4]._id, skillId: getSkill('Public Speaking')._id, type: 'TEACH', proficiency: 'Advanced', description: 'Toastmasters certified speaker. 1-on-1 vocal coaching.' },
    { userId: userDocs[4]._id, skillId: getSkill('Interview Preparation')._id, type: 'TEACH', proficiency: 'Advanced', description: 'Cracking behavioral interview rounds with STAR method.' },
    { userId: userDocs[4]._id, skillId: getSkill('Python')._id, type: 'LEARN', proficiency: 'Beginner', description: 'Starting programming journey for data automation.' },
  ]);

  console.log('Seeded User Skills (TEACH & LEARN).');

  // 4. Seed Workshops
  for (let i = 0; i < sampleWorkshops.length; i++) {
    const sw = sampleWorkshops[i];
    const date = new Date();
    date.setDate(date.getDate() + sw.daysAhead);

    await Workshop.create({
      title: sw.title,
      description: sw.description,
      category: sw.category,
      organizerId: userDocs[i % userDocs.length]._id,
      date,
      timeString: sw.timeString,
      location: sw.location,
      maxParticipants: sw.maxParticipants,
      participants: [userDocs[i % userDocs.length]._id, userDocs[(i + 1) % userDocs.length]._id],
      status: 'Upcoming',
    });
  }
  console.log('Seeded Workshops.');

  // 5. Seed Challenges
  await Challenge.insertMany(sampleChallenges);
  console.log('Seeded Practical Challenges.');

  // 6. Seed a sample scheduled session between Harshit and Ananya
  const scheduledDate = new Date();
  scheduledDate.setDate(scheduledDate.getDate() + 1);
  scheduledDate.setHours(16, 30, 0, 0);

  await Session.create({
    teacherId: userDocs[1]._id, // Ananya teaching UI/UX
    learnerId: userDocs[0]._id, // Harshit learning
    skillId: getSkill('UI/UX Design')._id,
    scheduledAt: scheduledDate,
    duration: 60,
    location: 'Design Studio / Central Library, Swaminarayan University',
    status: 'Scheduled',
  });

  // Seed a sample completed session
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 3);

  const completedSession = await Session.create({
    teacherId: userDocs[0]._id, // Harshit taught React Native
    learnerId: userDocs[2]._id, // Rohan learned
    skillId: getSkill('React Native')._id,
    scheduledAt: pastDate,
    duration: 60,
    location: 'FET Computer Lab 2, Swaminarayan University',
    status: 'Completed',
    completionConfirmedByTeacher: true,
    completionConfirmedByLearner: true,
    creditsTransferred: true,
  });

  console.log('Seeded sample Sessions.');
  console.log('*** Sahyog Database Seeded Successfully! ***');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
