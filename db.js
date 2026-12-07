import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    getRedirectResult,
    signInWithRedirect,
    signInWithPopup,
    signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

const firebaseConfig = {
    apiKey: 'AIzaSyCDTE9dPrsb5X05ZKT-uiVJ107Ucz9WpAo',
    authDomain: 'mokshitha-portfolio-e6d0c.firebaseapp.com',
    projectId: 'mokshitha-portfolio-e6d0c',
    storageBucket: 'mokshitha-portfolio-e6d0c.firebasestorage.app',
    messagingSenderId: '340779171023',
    appId: '1:340779171023:web:67b61e279091e976068bba',
    measurementId: 'G-1F0WDGRT4E'
};

const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);
const auth = getAuth(app);
const adminEmail = 'chmokshitha7@gmail.com';
const githubReposUrl = 'https://api.github.com/users/MSD-678/repos?sort=updated&per_page=15';
let githubRepositoriesPromise;
const blockedProjectTerms = [
    new RegExp(`\\b${String.fromCharCode(101, 115, 112)}(?:32)?\\b`, 'i'),
    new RegExp(`\\b${String.fromCharCode(101, 110, 110, 111, 108)}\\b`, 'i'),
    new RegExp(`\\b${String.fromCharCode(98, 97, 114, 99, 111, 100, 101)}s?\\b`, 'i'),
    new RegExp(`\\b${String.fromCharCode(116, 111, 117, 99, 104)}\\s+${String.fromCharCode(105, 110, 116, 101, 114, 102, 97, 99, 101)}\\b`, 'i')
];
const repositoryDescriptions = {
    secure_login_app: 'Authentication demo focused on sign-in flows and protected account access.',
    VulnerabilityScanner: 'Explores ways to identify and review common software security issues.',
    plant: 'Uses classical machine learning to identify plant diseases and suggest suitable fertilizers.',
    'phishing-email-detection': 'Classifies email samples using TF-IDF features and a Naive Bayes model.',
    Subject406: 'A game-development learning project, as documented in the repository.',
    'binary-to-decimal-converter': 'Converts binary values into their decimal equivalents.',
    Password_Strength_Analyzer: 'Evaluates password strength and gives feedback for stronger credentials.'
};
const defaultSiteContent = {
    profile: {
        name: 'Mokshitha Ch',
        bio: 'B.E. Computer Science & Engineering student at R.M.D. Engineering College.',
        githubUrl: 'https://github.com/MSD-678',
        linkedinUrl: 'https://www.linkedin.com/in/chereddy-mokshitha-reddy-7ab800411/',
        liveRenderUrl: window.location.origin
    },
    education: {
        entries: [
            {
                id: 'rmd-b-e-cse',
                program: 'B.E. Computer Science Engineering',
                institution: 'R.M.D. Engineering College',
                period: '2025–2029',
                result: 'Currently in 4th semester',
                details: 'Coursework includes data structures, Java, databases, operating systems, computer networks, algorithms, and web development frameworks.',
                order: 1
            },
            {
                id: 'akshara-cbse-twelfth',
                program: 'CBSE Class 12',
                institution: 'Akshara Vidyalaya',
                period: '2025',
                result: '82.2%',
                details: 'Senior Secondary education.',
                order: 2
            },
            {
                id: 'akshara-cbse-tenth',
                program: 'CBSE Class 10',
                institution: 'Akshara Vidyalaya',
                period: '2023',
                result: '81.6%',
                details: 'Secondary education.',
                order: 3
            }
        ]
    },
    skills: {
        categories: [
            { id: 'programming-languages', title: 'Programming Languages', skills: ['Java', 'Python', 'C', 'C++', 'JavaScript'] },
            { id: 'web-technologies', title: 'Web Technologies', skills: ['HTML5', 'CSS3', 'Adaptive Web Design'] },
            { id: 'hardware-iot', title: 'Hardware and IoT', skills: ['Microcontroller prototyping', 'RFID systems', 'Sensor integration'] },
            { id: 'developer-tools', title: 'Developer Tools and Cloud', skills: ['Visual Studio Code', 'Git and GitHub', 'Render', 'Blender', 'Unreal Engine'] }
        ]
    },
    personalDetails: {
        hostelDetails: 'Room 406, RMD Girls Hostel',
        homeDetails: 'Manubolu'
    }
};
const defaultProjects = [
    {
        id: 'default-dynamic-cloud-backed-developer-portfolio',
        title: 'Dynamic Cloud-Backed Developer Portfolio',
        category: 'featured',
        problem: 'Refactored a static template into a modular, database-driven portfolio featuring real-time Firestore content management, owner-only Google Sign-In admin controls, and a visitor contact inbox deployed on Render.',
        techStack: 'HTML5, CSS3, JavaScript, Firebase Firestore, Firebase Auth, Render',
        links: [
            { label: 'GitHub Repo', url: 'https://github.com/MSD-678/personal-portfolio' },
            { label: 'Live Render App', url: window.location.origin },
            { label: 'GitHub Profile', url: 'https://github.com/MSD-678' }
        ],
        order: 1,
        source: 'default'
    },
    {
        id: 'default-student-grade-management-system',
        title: 'Student Grade Management System',
        category: 'experience',
        problem: 'Implemented a Java grade analytics and record management application leveraging HashMap for O(1) student lookups and TreeMap for automatically sorted performance rankings.',
        techStack: 'Java, HashMap, TreeMap, Data Structures',
        links: [{ label: 'GitHub Profile', url: 'https://github.com/MSD-678' }],
        order: 1,
        source: 'default'
    },
    {
        id: 'default-smart-automated-self-billing-shopping-cart',
        title: 'Smart Automated Self-Billing Shopping Cart',
        category: 'hold',
        problem: 'Prototyped an automated self-checkout cart paired with a Flutter mobile app for QR cart pairing, live Firebase Realtime Database bill synchronization, RFID identification, and multi-point HX711 load cell weight verification.',
        holdReason: 'Paused after functional hardware-app prototyping due to team restructuring and reprioritizing 4th-semester CSE coursework.',
        techStack: 'Flutter, Dart, Firebase Realtime DB, Firebase Auth, HX711 Load Cells, RFID',
        links: [{ label: 'GitHub Profile', url: 'https://github.com/MSD-678' }],
        order: 1,
        source: 'default'
    },
    {
        id: 'default-3d-first-person-survival-shooter-prototype',
        title: '3D First-Person Survival Shooter Prototype',
        category: 'hold',
        problem: 'Designed custom 3D environment assets in Blender and implemented core first-person movement, combat mechanics, and level workflows in Unreal Engine.',
        holdReason: 'Placed on hold to focus on core software engineering coursework, data structures, and full-stack web applications.',
        techStack: 'Unreal Engine, Blender, 3D Asset Modeling',
        links: [{ label: 'GitHub Profile', url: 'https://github.com/MSD-678' }],
        order: 2,
        source: 'default'
    }
];

function isAllowedProject(project) {
    const stack = Array.isArray(project.techStack)
        ? project.techStack.join(' ')
        : String(project.techStack ?? project.stack ?? '');
    const links = Array.isArray(project.links)
        ? project.links.filter(link => link && typeof link === 'object').map(link => link.label)
        : [];
    const searchableText = [project.title, project.problem, project.holdReason, stack, ...links].join(' ');
    return !blockedProjectTerms.some(pattern => pattern.test(searchableText));
}

function normalizeProject(project, fallback = {}) {
    const category = ['featured', 'experience', 'hold'].includes(project.category)
        ? project.category
        : fallback.category || 'experience';
    const legacyLinks = [
        project.githubUrl && { label: 'GitHub', url: project.githubUrl },
        (project.liveUrl || project.demoUrl) && { label: 'Live Demo', url: project.liveUrl || project.demoUrl }
    ].filter(Boolean);
    return {
        ...fallback,
        ...project,
        category,
        techStack: project.techStack !== undefined
            ? project.techStack
            : project.stack ?? fallback.techStack ?? '',
        liveUrl: project.liveUrl !== undefined
            ? project.liveUrl
            : project.demoUrl || fallback.liveUrl || '',
        links: project.links !== undefined
            ? project.links
            : fallback.links || legacyLinks,
        holdReason: project.holdReason ?? fallback.holdReason ?? ''
    };
}

function projectsMatch(first, second) {
    const firstTitle = String(first.title || '').trim().toLowerCase();
    const secondTitle = String(second.title || '').trim().toLowerCase();
    if (firstTitle && firstTitle === secondTitle) return true;

    const normalizeUrl = value => String(value || '').trim().replace(/\/+$/, '').toLowerCase();
    const linkUrl = project => {
        const githubLink = Array.isArray(project.links)
            ? project.links.find(link => link && typeof link === 'object' && /github/i.test(link.label || ''))?.url
            : '';
        return normalizeUrl(project.githubUrl || githubLink);
    };
    const firstUrl = linkUrl(first);
    const secondUrl = linkUrl(second);
    const profileUrl = /^https:\/\/github\.com\/msd-678$/i;
    return firstUrl && firstUrl === secondUrl && !profileUrl.test(firstUrl);
}

export const isFirebaseConfigured = () => true;

export function getDefaultSiteContent() {
    return JSON.parse(JSON.stringify(defaultSiteContent));
}

export function getDefaultProjects() {
    return defaultProjects.map(project => ({
        ...project,
        links: project.links.map(link => ({ ...link }))
    }));
}

function getGithubRepositories() {
    if (!githubRepositoriesPromise) {
        githubRepositoriesPromise = fetch(githubReposUrl, {
            headers: { Accept: 'application/vnd.github+json' }
        }).then(async response => {
            if (!response.ok) {
                throw new Error(`GitHub repositories request failed (${response.status}).`);
            }
            const repositories = await response.json();
            if (!Array.isArray(repositories)) {
                throw new Error('GitHub returned an invalid repository list.');
            }
            return repositories;
        }).catch(error => {
            githubRepositoriesPromise = undefined;
            throw error;
        });
    }
    return githubRepositoriesPromise;
}

export async function loginAdmin() {
    const provider = new GoogleAuthProvider();
    let credential;
    try {
        credential = await signInWithPopup(auth, provider);
    } catch (error) {
        if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
            await signInWithRedirect(auth, provider);
            return;
        }
        throw error;
    }

    if (credential.user.email !== adminEmail) {
        await signOut(auth);
        throw new Error('Unauthorized account');
    }
}

export async function completeRedirectSignIn() {
    const credential = await getRedirectResult(auth);
    if (credential && credential.user.email !== adminEmail) {
        await signOut(auth);
        throw new Error('Unauthorized account');
    }
}

export async function logoutAdmin() {
    await signOut(auth);
}

export function onAdminStateChanged(callback) {
    return onAuthStateChanged(auth, user => callback(user?.email === adminEmail));
}

function requireAdmin() {
    if (auth.currentUser?.email !== adminEmail) {
        throw new Error('Unauthorized account');
    }
}

export async function getProjects() {
    const projectsQuery = query(
        collection(firestore, 'projects'),
        orderBy('order', 'asc')
    );
    const [snapshot, repositories] = await Promise.all([
        getDocs(projectsQuery),
        getGithubRepositories()
    ]);

    const savedProjects = snapshot.docs.map(document => ({
        id: document.id,
        ...document.data(),
        source: 'firestore'
    }));

    const projectRecords = [];
    const matchedDefaultIds = new Set();
    for (const savedProject of savedProjects) {
        const fallback = defaultProjects.find(project =>
            !matchedDefaultIds.has(project.id) && projectsMatch(project, savedProject)
        );
        const project = normalizeProject(savedProject, fallback);
        if (!isAllowedProject(project)) continue;
        if (fallback) matchedDefaultIds.add(fallback.id);
        if (!projectRecords.some(existing => projectsMatch(existing, project))) {
            projectRecords.push(project);
        }
    }

    for (const project of defaultProjects) {
        if (!matchedDefaultIds.has(project.id) &&
            isAllowedProject(project) &&
            !projectRecords.some(existing => projectsMatch(existing, project))) {
            projectRecords.push(project);
        }
    }

    const highestOrder = projectRecords.reduce((highest, project) => {
        const order = Number(project.order);
        return Number.isFinite(order) ? Math.max(highest, order) : highest;
    }, 0);
    const publicProjects = [];
    for (const repository of repositories) {
        if (!repository.name || repository.name.toLowerCase() === 'personal-portfolio') continue;

        const title = String(repository.name)
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, character => character.toUpperCase());
        const description = String(repository.description || '').trim();
        const project = {
            id: `github-${repository.id}`,
            title,
            category: 'experience',
            problem: description.length > 12
                ? description
                : repositoryDescriptions[repository.name] || `Source and implementation details for ${title}.`,
            techStack: [
                repository.language,
                ...(Array.isArray(repository.topics) ? repository.topics : [])
            ].filter(Boolean),
            links: [
                repository.html_url && { label: 'GitHub Repo', url: repository.html_url },
                repository.homepage && { label: 'Live Demo', url: repository.homepage }
            ].filter(Boolean),
            githubUrl: repository.html_url,
            liveUrl: repository.homepage || '',
            order: highestOrder + publicProjects.length + 1,
            source: 'github'
        };
        if (!isAllowedProject(project) ||
            projectRecords.some(existing => projectsMatch(existing, project)) ||
            publicProjects.some(existing => projectsMatch(existing, project))) {
            continue;
        }
        publicProjects.push(project);
    }

    return [...projectRecords, ...publicProjects];
}

export async function getCertifications() {
    const snapshot = await getDocs(collection(firestore, 'certifications'));
    return snapshot.docs.map(document => ({ id: document.id, ...document.data() }));
}

export async function fetchSiteContent() {
    const sectionKeys = Object.keys(defaultSiteContent);
    const snapshots = await Promise.all(sectionKeys.map(sectionKey =>
        getDoc(doc(firestore, 'siteContent', sectionKey))
    ));
    return Object.fromEntries(sectionKeys.map((sectionKey, index) => [
        sectionKey,
        {
            ...defaultSiteContent[sectionKey],
            ...(snapshots[index].exists() ? snapshots[index].data() : {})
        }
    ]));
}

export async function saveSiteSection(sectionKey, data) {
    requireAdmin();
    if (!Object.prototype.hasOwnProperty.call(defaultSiteContent, sectionKey)) {
        throw new Error('Unknown site content section.');
    }
    await setDoc(doc(firestore, 'siteContent', sectionKey), data);
}

export async function saveProject(id, data) {
    requireAdmin();
    const links = Array.isArray(data.links)
        ? data.links
            .filter(link => link && typeof link === 'object')
            .map(link => ({ label: String(link.label || '').trim(), url: String(link.url || '').trim() }))
            .filter(link => link.label && link.url)
        : normalizeProject(data).links;
    const githubUrl = data.githubUrl ||
        links.find(link => /github/i.test(link.label))?.url || '';
    const liveUrl = data.liveUrl || data.demoUrl ||
        links.find(link => /(live|demo|render)/i.test(link.label))?.url || '';
    const projectData = {
        ...data,
        category: data.category || 'experience',
        techStack: data.techStack ?? data.stack ?? '',
        githubUrl,
        liveUrl,
        links
    };
    if (!['featured', 'experience', 'hold'].includes(projectData.category)) {
        throw new Error('Choose a valid project category.');
    }
    if (projectData.category === 'hold' && !String(projectData.holdReason || '').trim()) {
        throw new Error('Add a reason before placing this project on hold.');
    }
    if (!isAllowedProject(projectData)) {
        throw new Error('Remove unsupported terms from the project title, description, and tech stack.');
    }

    if (id) {
        await updateDoc(doc(firestore, 'projects', id), projectData);
        return id;
    }
    const reference = await addDoc(collection(firestore, 'projects'), projectData);
    return reference.id;
}

export async function removeProject(id) {
    requireAdmin();
    await deleteDoc(doc(firestore, 'projects', id));
}

export async function saveCertification(id, data) {
    requireAdmin();
    if (id) {
        await updateDoc(doc(firestore, 'certifications', id), data);
        return id;
    }
    const reference = await addDoc(collection(firestore, 'certifications'), data);
    return reference.id;
}

export async function removeCertification(id) {
    requireAdmin();
    await deleteDoc(doc(firestore, 'certifications', id));
}

export async function fetchMessages() {
    requireAdmin();
    const messagesQuery = query(
        collection(firestore, 'messages'),
        orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(messagesQuery);
    return snapshot.docs.map(document => ({ id: document.id, ...document.data() }));
}

export async function removeMessage(id) {
    requireAdmin();
    await deleteDoc(doc(firestore, 'messages', id));
}

export async function saveMessage({ name, emailOrLinkedIn, message }) {
    const submission = {
        name: String(name || '').trim(),
        emailOrLinkedIn: String(emailOrLinkedIn || '').trim(),
        message: String(message || '').trim()
    };

    if (!submission.name || !submission.emailOrLinkedIn || !submission.message) {
        throw new Error('Name, email or LinkedIn, and message are required.');
    }

    await addDoc(collection(firestore, 'messages'), {
        ...submission,
        createdAt: serverTimestamp()
    });
}
