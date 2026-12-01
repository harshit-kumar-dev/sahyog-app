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
  { name: 'React Native', category: 'Technology', description: 'Cross-platform mobile app development with React and Expo.' },
  { name: 'Python', category: 'Technology', description: 'General purpose programming, scripting, and backend APIs.' },
  { name: 'C++', category: 'Technology', description: 'Systems programming, competitive programming, and STL.' },
  { name: 'Data Structures & Algorithms', category: 'Technology', description: 'Trees, graphs, dynamic programming, and technical interview prep.' },
  { name: 'Web Development (MERN)', category: 'Technology', description: 'MongoDB, Express, React, and Node.js full-stack.' },
  { name: 'Machine Learning', category: 'Technology', description: 'Supervised, unsupervised models, pandas, and scikit-learn.' },
  { name: 'Git & GitHub', category: 'Technology', description: 'Version control, branching workflows, PRs, and collaborative coding.' },
  { name: 'SQL & Database Design', category: 'Technology', description: 'Relational databases, joins, normalization, and query optimization.' },

  // Design
  { name: 'UI/UX Design', category: 'Design', description: 'User-centered design, wireframing, typography, and user research.' },
  { name: 'Figma', category: 'Design', description: 'Component design systems, auto-layout, variants, and interactive prototyping.' },
  { name: 'Graphic Design', category: 'Design', description: 'Branding, visual hierarchy, posters, and vector illustrations.' },
  { name: 'Canva', category: 'Design', description: 'Quick social media banners, pitch decks, and presentations.' },

  // Communication
  { name: 'Public Speaking', category: 'Communication', description: 'Overcoming stage fright, voice modulation, and storytelling.' },
  { name: 'Interview Preparation', category: 'Communication', description: 'HR rounds, behavioral questions (STAR method), and mock interviews.' },
  { name: 'English Speaking', category: 'Communication', description: 'Daily conversational fluency and confidence building.' },
  { name: 'Group Discussion (GD)', category: 'Communication', description: 'Structuring arguments, counter-points, and body language.' },

  // Content Creation
  { name: 'Photography', category: 'Content Creation', description: 'Camera composition, exposure triangle, and mobile photography.' },
  { name: 'Video Editing (Premiere / CapCut)', category: 'Content Creation', description: 'Reels, pacing, color grading, and audio syncing.' },
  { name: 'Content Writing', category: 'Content Creation', description: 'Blogs, technical documentation, and LinkedIn articles.' },

  // Academics
  { name: 'Engineering Mathematics', category: 'Academics', description: 'Calculus, linear algebra, and differential equations.' },
  { name: 'Operating Systems', category: 'Academics', description: 'Processes, threads, CPU scheduling, and memory management.' },
  { name: 'Computer Networks', category: 'Academics', description: 'OSI layers, TCP/IP, routing, and network security.' },

  // Other
  { name: 'Entrepreneurship & Pitching', category: 'Other', description: 'Startup ideation, business models, and investor pitch decks.' },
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
    bio: 'React Native & Full-Stack developer. Love building mobile apps, optimizing UI experiences, and guiding peers in tech!',
    credits: 8,
    sessionsTaughtCount: 6,
    sessionsLearnedCount: 2,
    availability: 'Evenings after 5 PM, Weekends anytime',
    coordinates: [72.5310, 23.2380],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/harshit-dev',
      github: 'https://github.com/harshit-kumar-dev',
      leetcode: 'https://leetcode.com/harshit_dev',
    },
  },
  {
    name: 'Kajal Patel',
    email: 'kajal@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'AI & Data Science Block',
    bio: 'Python developer and ML enthusiast. Passionate about computer vision, pandas data analysis, and building intelligent models.',
    credits: 9,
    sessionsTaughtCount: 7,
    sessionsLearnedCount: 3,
    availability: 'Mon, Wed, Fri 4-7 PM',
    coordinates: [72.5318, 23.2388],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/kajal-patel',
      github: 'https://github.com/kajalpatel-ai',
      leetcode: 'https://leetcode.com/kajal_code',
    },
  },
  {
    name: 'Rohan Sharma',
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
    socialLinks: {
      github: 'https://github.com/rohan-sharma-dsa',
      leetcode: 'https://leetcode.com/rohan_sharma',
    },
  },
  {
    name: 'Priya Mehta',
    email: 'priya@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Design & Multimedia Studio',
    bio: 'Product designer & Figma enthusiast. Led UI designs for 3 campus hackathons. Let us make beautiful interfaces!',
    credits: 7,
    sessionsTaughtCount: 5,
    sessionsLearnedCount: 2,
    availability: 'Tue, Thu, Sat 3-6 PM',
    coordinates: [72.5325, 23.2395],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/priya-mehta-design',
      instagram: 'https://instagram.com/priya_uiux',
    },
  },
  {
    name: 'Aarav Shah',
    email: 'aarav@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Information Technology Wing',
    bio: 'Database geek and backend developer. Passionate about query optimization, PostgreSQL, indexing, and Git workflows.',
    credits: 6,
    sessionsTaughtCount: 4,
    sessionsLearnedCount: 1,
    availability: 'Weekdays after 4 PM',
    coordinates: [72.5320, 23.2370],
    socialLinks: {
      github: 'https://github.com/aarav-shah-db',
      linkedin: 'https://linkedin.com/in/aaravshah-it',
    },
  },
  {
    name: 'Sneha Verma',
    email: 'sneha@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Management & Humanities Wing',
    bio: 'Toastmasters president & campus debate finalist. Love helping students overcome stage fear and ace placement interviews.',
    credits: 8,
    sessionsTaughtCount: 8,
    sessionsLearnedCount: 2,
    availability: 'Tuesday & Thursday 5-7 PM',
    coordinates: [72.5330, 23.2401],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/sneha-verma-speaker',
    },
  },
  {
    name: 'Aditya Joshi',
    email: 'aditya@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'FET Computer Science Labs',
    bio: 'MERN stack enthusiast and open-source contributor. Always ready to build web apps and pair program on college projects.',
    credits: 5,
    sessionsTaughtCount: 3,
    sessionsLearnedCount: 4,
    availability: 'Mon, Wed 5-8 PM',
    coordinates: [72.5298, 23.2382],
    socialLinks: {
      github: 'https://github.com/aditya-joshi-web',
    },
  },
  {
    name: 'Ananya Rao',
    email: 'ananya@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Department of Design',
    bio: 'Graphic artist and visual storyteller. Passionate about campus event posters, vector illustrations, and Canva masterclasses.',
    credits: 6,
    sessionsTaughtCount: 4,
    sessionsLearnedCount: 1,
    availability: 'Weekends 10 AM - 2 PM',
    coordinates: [72.5312, 23.2392],
    socialLinks: {
      instagram: 'https://instagram.com/ananya_designs',
    },
  },
  {
    name: 'Siddharth Nair',
    email: 'siddharth@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Central Library & Reading Hall',
    bio: 'GATE aspirant focusing on Engineering Mathematics and core computer science concepts. Looking for focused study pods.',
    credits: 7,
    sessionsTaughtCount: 5,
    sessionsLearnedCount: 3,
    availability: 'Daily mornings 8-11 AM',
    coordinates: [72.5315, 23.2385],
  },
  {
    name: 'Pooja Trivedi',
    email: 'pooja@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Media & Communication Wing',
    bio: 'Video editor and creative content writer. Creates reels, YouTube explainers, and technical documentation for campus clubs.',
    credits: 8,
    sessionsTaughtCount: 6,
    sessionsLearnedCount: 2,
    availability: 'Evenings 6-8 PM',
    coordinates: [72.5328, 23.2378],
  },
  {
    name: 'Devansh Desai',
    email: 'devansh@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Cyber Security & Networks Lab',
    bio: 'Networking enthusiast working on Cisco packet tracer, OSI architecture, and basic ethical hacking labs.',
    credits: 6,
    sessionsTaughtCount: 3,
    sessionsLearnedCount: 2,
    availability: 'Friday & Saturday afternoons',
    coordinates: [72.5302, 23.2390],
  },
  {
    name: 'Riya Gupta',
    email: 'riya@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Campus Garden & Gazebo Study Hub',
    bio: 'Campus photographer and visual chronicler. Loves capturing golden hour architecture, candid student life, and street portraits.',
    credits: 5,
    sessionsTaughtCount: 4,
    sessionsLearnedCount: 3,
    availability: 'Golden hour 4:30 - 6:30 PM',
    coordinates: [72.5308, 23.2368],
  },
  {
    name: 'Aman Verma',
    email: 'aman@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Management Studies Block',
    bio: 'E-Cell coordinator. Active in business model canvas ideation, pitch deck creation, and startup case study discussions.',
    credits: 7,
    sessionsTaughtCount: 5,
    sessionsLearnedCount: 2,
    availability: 'Wed & Fri 4-6 PM',
    coordinates: [72.5335, 23.2398],
  },
  {
    name: 'Tanvi Kulkarni',
    email: 'tanvi@sahyog.edu',
    password: 'password123',
    gender: 'female',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Student Activity Centre (SAC)',
    bio: 'English literature & communications student. Loves running mock group discussions, vocabulary workshops, and interview coaching.',
    credits: 6,
    sessionsTaughtCount: 5,
    sessionsLearnedCount: 1,
    availability: 'Monday to Thursday 5-7 PM',
    coordinates: [72.5316, 23.2365],
  },
  {
    name: 'Yash Rajput',
    email: 'yash@sahyog.edu',
    password: 'password123',
    gender: 'male',
    college: 'Swaminarayan University, Gandhinagar',
    campus: 'Sports Complex & Pavilion',
    bio: 'Acoustic guitar player for 4 years. Can teach fundamental chords, rhythm strumming, and fingerpicking to beginners.',
    credits: 5,
    sessionsTaughtCount: 3,
    sessionsLearnedCount: 2,
    availability: 'Weekends 4-7 PM',
    coordinates: [72.5307, 23.2398],
  },
];

const sampleWorkshops = [
  {
    title: 'Zero to Hero in React Native Components',
    description: 'Hands-on live coding building responsive mobile UI cards, bottom sheets, and custom hooks with Expo.',
    category: 'Technology',
    timeString: '3:30 PM - 5:30 PM',
    location: 'FET Computer Lab 3, Swaminarayan University, Gandhinagar',
    maxParticipants: 35,
    daysAhead: 2,
  },
  {
    title: 'Figma Mastery: Design Systems & Interactive Prototypes',
    description: 'Master auto-layout, design tokens, component variants, and clickable micro-interactions in Figma.',
    category: 'Design',
    timeString: '4:00 PM - 6:00 PM',
    location: 'Design & Multimedia Studio, Swaminarayan University',
    maxParticipants: 25,
    daysAhead: 4,
  },
  {
    title: 'Cracking Placement DSA: Trees, Graphs & Dynamic Programming',
    description: 'Live whiteboard problem breakdown and algorithmic patterns for top campus placement coding tests.',
    category: 'Technology',
    timeString: '5:00 PM - 7:00 PM',
    location: 'Central Seminar Hall 1, Swaminarayan University',
    maxParticipants: 50,
    daysAhead: 5,
  },
  {
    title: 'Stage Presence & Overcoming Public Speaking Anxiety',
    description: 'Interactive session with vocal drills, body posture exercises, and impromptu speaking practice.',
    category: 'Communication',
    timeString: '4:30 PM - 6:00 PM',
    location: 'Main Auditorium, Swaminarayan University, Gandhinagar',
    maxParticipants: 40,
    daysAhead: 6,
  },
  {
    title: 'Python for Data Analysis & Machine Learning Basics',
    description: 'Explore Pandas dataframes, data visualization with Seaborn, and train your first classification model.',
    category: 'Technology',
    timeString: '2:00 PM - 4:30 PM',
    location: 'AI Research Lab, Swaminarayan University',
    maxParticipants: 30,
    daysAhead: 7,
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

  const getSkill = (name) => insertedSkills.find((s) => s.name === name);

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
      socialLinks: u.socialLinks || {},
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

  // Mapping helper by email
  const uMap = {};
  userDocs.forEach((u) => { uMap[u.email] = u; });

  // 3. Link User Skills:
  // Distinct breakdown ensuring AT LEAST 5+ in each role (TEACH, LEARN, CO_STUDY)
  const skillsToCreate = [
    // --- ROLE 1: MENTORS (TEACH) - 7 distinct mentors ---
    {
      userId: uMap['harshit@sahyog.edu']._id,
      skillId: getSkill('React Native')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Full mobile app development mentoring: state management, animations, and Expo deployment.',
      shareSocials: true,
    },
    {
      userId: uMap['harshit@sahyog.edu']._id,
      skillId: getSkill('Web Development (MERN)')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Backend architecture with Express, MongoDB aggregation pipelines, and JWT authorization.',
      shareSocials: true,
    },
    {
      userId: uMap['kajal@sahyog.edu']._id,
      skillId: getSkill('Python')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Python from basics to object-oriented programming, data scraping, and automation scripts.',
      shareSocials: true,
    },
    {
      userId: uMap['kajal@sahyog.edu']._id,
      skillId: getSkill('Machine Learning')._id,
      type: 'TEACH',
      proficiency: 'Intermediate',
      pricingType: 'FREE',
      fee: 0,
      description: 'Hands-on scikit-learn models, linear regression, decision trees, and model evaluation.',
      shareSocials: true,
    },
    {
      userId: uMap['rohan@sahyog.edu']._id,
      skillId: getSkill('Data Structures & Algorithms')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Top-tier interview prep: dynamic programming, graph traversals, and recursion tree breakdown.',
      shareSocials: true,
    },
    {
      userId: uMap['priya@sahyog.edu']._id,
      skillId: getSkill('UI/UX Design')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Design thinking, user journey mapping, wireframing, and creating scalable UI kits.',
      shareSocials: true,
    },
    {
      userId: uMap['aarav@sahyog.edu']._id,
      skillId: getSkill('SQL & Database Design')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Relational database schema architecture, indexing, execution plans, and normalization.',
      shareSocials: true,
    },
    {
      userId: uMap['sneha@sahyog.edu']._id,
      skillId: getSkill('Public Speaking')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: '1-on-1 vocal coaching, stage confidence, body language, and impromptu speaking drills.',
      shareSocials: true,
    },
    {
      userId: uMap['aditya@sahyog.edu']._id,
      skillId: getSkill('Git & GitHub')._id,
      type: 'TEACH',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Branching strategies, resolving tricky merge conflicts, and creating stellar open-source PRs.',
      shareSocials: true,
    },

    // --- ROLE 2: LEARNERS (LEARN) - 6 distinct students seeking a mentor ---
    {
      userId: uMap['harshit@sahyog.edu']._id,
      skillId: getSkill('UI/UX Design')._id,
      type: 'LEARN',
      proficiency: 'Beginner',
      pricingType: 'FREE',
      fee: 0,
      description: 'Looking for a design mentor to review my mobile screens and give feedback on color systems.',
      shareSocials: true,
    },
    {
      userId: uMap['kajal@sahyog.edu']._id,
      skillId: getSkill('Data Structures & Algorithms')._id,
      type: 'LEARN',
      proficiency: 'Beginner',
      pricingType: 'FREE',
      fee: 0,
      description: 'Need guidance to tackle binary trees and recursion for upcoming campus placement tests.',
      shareSocials: true,
    },
    {
      userId: uMap['rohan@sahyog.edu']._id,
      skillId: getSkill('Machine Learning')._id,
      type: 'LEARN',
      proficiency: 'Beginner',
      pricingType: 'FREE',
      fee: 0,
      description: 'Eager to learn fundamentals of ML models and neural network basics from a peer.',
      shareSocials: true,
    },
    {
      userId: uMap['priya@sahyog.edu']._id,
      skillId: getSkill('React Native')._id,
      type: 'LEARN',
      proficiency: 'Beginner',
      pricingType: 'FREE',
      fee: 0,
      description: 'Want a mentor to guide me in converting my Figma UI mockups into live Expo components.',
      shareSocials: true,
    },
    {
      userId: uMap['siddharth@sahyog.edu']._id,
      skillId: getSkill('Python')._id,
      type: 'LEARN',
      proficiency: 'Beginner',
      pricingType: 'FREE',
      fee: 0,
      description: 'Looking for a patient peer to teach me Python programming for engineering simulations.',
      shareSocials: true,
    },
    {
      userId: uMap['pooja@sahyog.edu']._id,
      skillId: getSkill('Graphic Design')._id,
      type: 'LEARN',
      proficiency: 'Beginner',
      pricingType: 'FREE',
      fee: 0,
      description: 'Want to learn typography, visual layout, and raster graphics for digital media thumbnails.',
      shareSocials: true,
    },

    // --- ROLE 3: COLLABORATIVE STUDY BUDDIES (CO_STUDY) - 6 distinct students ---
    {
      userId: uMap['harshit@sahyog.edu']._id,
      skillId: getSkill('Data Structures & Algorithms')._id,
      type: 'CO_STUDY',
      proficiency: 'Intermediate',
      pricingType: 'FREE',
      fee: 0,
      description: 'Looking for a study partner to solve 2-3 LeetCode Mediums daily and discuss problem intuition.',
      shareSocials: true,
    },
    {
      userId: uMap['kajal@sahyog.edu']._id,
      skillId: getSkill('Python')._id,
      type: 'CO_STUDY',
      proficiency: 'Intermediate',
      pricingType: 'FREE',
      fee: 0,
      description: 'Seeking a study buddy to collaborate on an end-to-end Sentiment Analysis project this weekend.',
      shareSocials: true,
    },
    {
      userId: uMap['rohan@sahyog.edu']._id,
      skillId: getSkill('C++')._id,
      type: 'CO_STUDY',
      proficiency: 'Advanced',
      pricingType: 'FREE',
      fee: 0,
      description: 'Want a practice partner for virtual Codeforces / CodeChef contests and post-contest upsolving.',
      shareSocials: true,
    },
    {
      userId: uMap['aarav@sahyog.edu']._id,
      skillId: getSkill('SQL & Database Design')._id,
      type: 'CO_STUDY',
      proficiency: 'Intermediate',
      pricingType: 'FREE',
      fee: 0,
      description: 'Looking for a study partner to solve LeetCode database problems and master SQL window functions.',
      shareSocials: true,
    },
    {
      userId: uMap['sneha@sahyog.edu']._id,
      skillId: getSkill('Interview Preparation')._id,
      type: 'CO_STUDY',
      proficiency: 'Intermediate',
      pricingType: 'FREE',
      fee: 0,
      description: 'Let us take mock HR and behavioral interviews of each other using the STAR technique.',
      shareSocials: true,
    },
    {
      userId: uMap['devansh@sahyog.edu']._id,
      skillId: getSkill('Computer Networks')._id,
      type: 'CO_STUDY',
      proficiency: 'Intermediate',
      pricingType: 'FREE',
      fee: 0,
      description: 'Looking for a study partner to prepare for end-semester Computer Networks exams and lab viva.',
      shareSocials: true,
    },
  ];

  await UserSkill.insertMany(skillsToCreate);
  console.log(`Seeded ${skillsToCreate.length} User Skills across TEACH, LEARN, and CO_STUDY roles.`);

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

  // 6. Seed a sample scheduled session between Harshit and Priya
  const scheduledDate = new Date();
  scheduledDate.setDate(scheduledDate.getDate() + 1);
  scheduledDate.setHours(16, 30, 0, 0);

  await Session.create({
    teacherId: uMap['priya@sahyog.edu']._id, // Priya teaching UI/UX
    learnerId: uMap['harshit@sahyog.edu']._id, // Harshit learning
    skillId: getSkill('UI/UX Design')._id,
    scheduledAt: scheduledDate,
    duration: 60,
    location: 'Design Studio / Central Library, Swaminarayan University',
    status: 'Scheduled',
  });

  // Seed a sample completed session
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 3);

  await Session.create({
    teacherId: uMap['harshit@sahyog.edu']._id, // Harshit taught React Native
    learnerId: uMap['rohan@sahyog.edu']._id, // Rohan learned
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
