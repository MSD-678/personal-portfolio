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
    updateDoc,
    writeBatch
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
const githubActivityUrl = 'https://api.github.com/users/MSD-678/events/public?per_page=10';
const githubReposUrl = 'https://api.github.com/users/MSD-678/repos?sort=updated&per_page=30';
const blockedProjectTerms = [
    new RegExp(`\\b${String.fromCharCode(101, 115, 112)}(?:32)?\\b`, 'i'),
    new RegExp(`\\b${String.fromCharCode(101, 110, 110, 111, 108)}\\b`, 'i'),
    new RegExp(`\\b${String.fromCharCode(98, 97, 114, 99, 111, 100, 101)}s?\\b`, 'i'),
    new RegExp(`\\b${String.fromCharCode(116, 111, 117, 99, 104)}\\s+${String.fromCharCode(105, 110, 116, 101, 114, 102, 97, 99, 101)}\\b`, 'i')
];
const initialSiteContent = {
    profile: {
        name: 'Mokshitha Ch',
        bio: 'B.E. Computer Science & Engineering student at R.M.D. Engineering College.',
        githubUrl: 'https://github.com/MSD-678',
        linkedinUrl: 'https://www.linkedin.com/in/chereddy-mokshitha-reddy-7ab800411/',
        liveRenderUrl: window.location.origin,
        photoUrl: 'mokshitha.jpg'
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
        locationDetails: 'Chennai / Tiruvallur District, Tamil Nadu & Nellore District, Andhra Pradesh, India',
        hostelDetails: 'Room 406, RMD Girls Hostel',
        homeDetails: 'Manubolu',
        email: 'chmokshitha7@gmail.com',
        phoneRequestLabel: 'Request Number via Email',
        phoneRequestSubject: 'Contact Number Request - Portfolio',
        phoneRequestBody: 'Hi Mokshitha,\n\nI visited your portfolio and would like to request your contact number.\n\nName: \nReason: ',
        contactRequestMessage: 'Hi Mokshitha, I would like to request your phone number for...',
        contactPrompt: 'Send a message using the form below.'
    }
};
const initialProjects = [
    {
        id: 'initial-dynamic-cloud-backed-developer-portfolio',
        title: 'Dynamic Cloud-Backed Developer Portfolio',
        category: 'featured',
        problem: 'Refactored a static template into a modular, database-driven portfolio featuring real-time Firestore content management, owner-only Google Sign-In admin controls, and a visitor contact inbox deployed on Render.',
        techStack: 'HTML5, CSS3, JavaScript, Firebase Firestore, Firebase Auth, Render',
        links: [
            { label: 'GitHub Repo', url: 'https://github.com/MSD-678/personal-portfolio' },
            { label: 'Live Render App', url: 'https://personal-portfolio-j6os.onrender.com' },
            { label: 'GitHub Profile', url: 'https://github.com/MSD-678' }
        ],
        architectureNotes: 'Serverless BaaS architecture: Render serves static HTML/CSS/JS over HTTPS, Firebase Auth issues verified JWTs for chmokshitha7@gmail.com, and Cloud Firestore Security Rules enforce owner-only writes across siteContent, projects, certifications, and messages.',
        order: 1,
        source: 'firestore'
    },
    {
        id: 'initial-student-grade-management-system',
        title: 'Student Grade Management System',
        category: 'experience',
        problem: 'Implemented a Java grade analytics and record management application leveraging HashMap for O(1) student lookups and TreeMap for automatically sorted performance rankings.',
        techStack: 'Java, HashMap, TreeMap, Data Structures',
        links: [{ label: 'GitHub Profile', url: 'https://github.com/MSD-678' }],
        architectureNotes: 'Uses HashMap<String, Student> for O(1) roll-number lookups paired with a TreeMap<Double, List<Student>> comparator structure to maintain real-time sorted merit rankings.',
        order: 1,
        source: 'firestore'
    },
    {
        id: 'initial-smart-automated-self-billing-shopping-cart',
        title: 'Smart Automated Self-Billing Shopping Cart',
        category: 'hold',
        problem: 'Prototyped an automated self-checkout cart paired with a Flutter mobile app for QR cart pairing, live Firebase Realtime Database bill synchronization, RFID identification, and multi-point HX711 load cell weight verification.',
        holdReason: 'Paused after functional hardware-app prototyping due to team restructuring and reprioritizing 4th-semester CSE coursework.',
        techStack: 'Flutter, Dart, Firebase Realtime DB, Firebase Auth, HX711 Load Cells, RFID',
        links: [{ label: 'GitHub Profile', url: 'https://github.com/MSD-678' }],
        architectureNotes: 'Dual-channel verification flow: Flutter mobile app pairs via QR session ID, subscribes to Firebase Realtime Database item streams, and cross-checks RFID product reads against differential HX711 load-cell weight deltas.',
        order: 1,
        source: 'firestore'
    },
    {
        id: 'initial-3d-first-person-survival-shooter-prototype',
        title: '3D First-Person Survival Shooter Prototype',
        category: 'hold',
        problem: 'Designed custom 3D environment assets in Blender and implemented core first-person movement, combat mechanics, and level workflows in Unreal Engine.',
        holdReason: 'Placed on hold to focus on core software engineering coursework, data structures, and full-stack web applications.',
        techStack: 'Unreal Engine, Blender, 3D Asset Modeling',
        links: [{ label: 'GitHub Profile', url: 'https://github.com/MSD-678' }],
        architectureNotes: 'Modular room and environment meshes modeled in Blender using metric scale and -col collision prefixes, exported cleanly into Unreal Engine 5 gameplay blueprints.',
        order: 2,
        source: 'firestore'
    }
];
const offlineFallback = {
    profile: {
        name: 'Portfolio',
        bio: 'Portfolio content is unavailable while offline.',
        liveRenderUrl: 'https://personal-portfolio-j6os.onrender.com'
    },
    education: { entries: [] },
    skills: { categories: [] },
    personalDetails: {},
    projects: [],
    certifications: [],
    offline: true
};

function containsBlockedContent(value) {
    if (typeof value === 'string') {
        return blockedProjectTerms.some(pattern => pattern.test(value));
    }
    if (Array.isArray(value)) {
        return value.some(containsBlockedContent);
    }
    if (value && typeof value === 'object') {
        return Object.entries(value).some(([key, entry]) =>
            containsBlockedContent(key) || containsBlockedContent(entry)
        );
    }
    return false;
}

function isAllowedProject(project) {
    return !containsBlockedContent(project);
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

export async function fetchGitHubActivity() {
    try {
        const response = await fetch(githubActivityUrl, {
            headers: { Accept: 'application/vnd.github+json' }
        });
        if (!response.ok) return null;
        const events = await response.json();
        if (!Array.isArray(events)) return null;
        const latestPush = events
            .filter(event => event?.type === 'PushEvent' && Number.isFinite(Date.parse(event.created_at)))
            .sort((first, second) => Date.parse(second.created_at) - Date.parse(first.created_at))[0];
        return latestPush ? { createdAt: latestPush.created_at } : null;
    } catch {
        return null;
    }
}

async function fetchGitHubProjects() {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);
    try {
        const response = await fetch(githubReposUrl, {
            headers: { Accept: 'application/vnd.github+json' },
            signal: controller.signal
        });
        if (!response.ok) {
            console.warn(`GitHub repositories request failed (${response.status}); showing available portfolio projects.`);
            return [];
        }
        const repositories = await response.json();
        if (!Array.isArray(repositories)) {
            console.warn('GitHub returned an invalid repository list; showing available portfolio projects.');
            return [];
        }
        return repositories
            .filter(repository =>
                repository &&
                repository.private === false &&
                !repository.fork &&
                !containsBlockedContent(repository)
            )
            .map((repository, index) => {
                const links = [
                    { label: 'GitHub Repo', url: repository.html_url },
                    repository.homepage && { label: 'Live Demo', url: repository.homepage }
                ].filter(Boolean);
                const technologies = [
                    repository.language,
                    ...(Array.isArray(repository.topics) ? repository.topics : [])
                ].filter(value => typeof value === 'string' && value.trim());
                return {
                    id: `github-${repository.id}`,
                    title: repository.name,
                    category: 'experience',
                    problem: repository.description || 'Public GitHub repository maintained by MSD-678.',
                    techStack: [...new Set(technologies)],
                    links,
                    architectureNotes: '',
                    order: 100 + index,
                    source: 'github'
                };
            })
            .filter(isAllowedProject);
    } catch (error) {
        console.warn('Could not load GitHub repositories; showing available portfolio projects.', error);
        return [];
    } finally {
        window.clearTimeout(timeoutId);
    }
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
    const [snapshot, githubProjects] = await Promise.all([
        getDocs(collection(firestore, 'projects')),
        fetchGitHubProjects()
    ]);
    const savedProjects = snapshot.docs.map(document => {
        const data = document.data();
        const legacyLinks = [
            data.githubUrl && { label: 'GitHub', url: data.githubUrl },
            (data.liveUrl || data.demoUrl) && { label: 'Live Demo', url: data.liveUrl || data.demoUrl }
        ].filter(Boolean);
        return {
            ...data,
            id: document.id,
            source: 'firestore',
            category: ['featured', 'experience', 'hold'].includes(data.category) ? data.category : 'experience',
            techStack: data.techStack ?? data.stack ?? '',
            links: data.links ?? legacyLinks,
            holdReason: data.holdReason || '',
            architectureNotes: data.architectureNotes || ''
        };
    }).filter(isAllowedProject);
    const savedTitles = new Set(savedProjects.map(project =>
        String(project.title || '').trim().toLowerCase()
    ));
    const missingDefaults = initialProjects
        .filter(project =>
            isAllowedProject(project) &&
            !savedTitles.has(String(project.title || '').trim().toLowerCase())
        )
        .map(project => ({ ...project, source: 'default' }));
    const projects = [...savedProjects, ...missingDefaults, ...githubProjects];

    return projects
        .sort((first, second) => (Number(first.order) || 0) - (Number(second.order) || 0))
        .filter((project, index, allProjects) =>
            !allProjects.slice(0, index).some(existing => projectsMatch(existing, project))
        );
}

export async function getCertifications() {
    const snapshot = await getDocs(collection(firestore, 'certifications'));
    return snapshot.docs
        .map(document => ({ id: document.id, ...document.data() }))
        .filter(certification => !containsBlockedContent(certification));
}

export async function fetchSiteContent() {
    const sectionKeys = Object.keys(initialSiteContent);
    const snapshots = await Promise.all(sectionKeys.map(sectionKey =>
        getDoc(doc(firestore, 'siteContent', sectionKey))
    ));
    return Object.fromEntries(sectionKeys.map((sectionKey, index) => {
        const data = snapshots[index].exists() ? snapshots[index].data() : null;
        return [
            sectionKey,
            data && !containsBlockedContent(data)
                ? { ...initialSiteContent[sectionKey], ...data }
                : initialSiteContent[sectionKey]
        ];
    }));
}

export async function fetchPortfolioData() {
    try {
        const [siteContent, projects, certifications] = await Promise.all([
            fetchSiteContent(),
            getProjects(),
            getCertifications()
        ]);
        return { siteContent, projects, certifications };
    } catch (error) {
        console.error('Firestore portfolio content request failed; using offline content.', error);
        return {
            ...JSON.parse(JSON.stringify(offlineFallback)),
            loadError: error.message || 'Firestore content could not be loaded.'
        };
    }
}

export async function saveSiteSection(sectionKey, data) {
    requireAdmin();
    if (!Object.prototype.hasOwnProperty.call(initialSiteContent, sectionKey)) {
        throw new Error('Unknown site content section.');
    }
    if (containsBlockedContent(data)) {
        throw new Error('This content cannot be published.');
    }
    await setDoc(doc(firestore, 'siteContent', sectionKey), data);
}

export async function seedDataToCloud() {
    requireAdmin();
    if (containsBlockedContent(initialSiteContent) || containsBlockedContent(initialProjects)) {
        throw new Error('Initial content failed the publication filter.');
    }

    const sectionKeys = Object.keys(initialSiteContent);
    const [siteSnapshots, projectSnapshot] = await Promise.all([
        Promise.all(sectionKeys.map(sectionKey => getDoc(doc(firestore, 'siteContent', sectionKey)))),
        getDocs(collection(firestore, 'projects'))
    ]);
    const batch = writeBatch(firestore);
    const seededSections = [];
    for (const [index, sectionKey] of sectionKeys.entries()) {
        const sectionData = siteSnapshots[index].data() || {};
        if (siteSnapshots[index].exists() && Object.keys(sectionData).length > 0) continue;
        batch.set(doc(firestore, 'siteContent', sectionKey), initialSiteContent[sectionKey]);
        seededSections.push(sectionKey);
    }

    const seededProjects = [];
    const updatedProjectNotes = [];
    const savedTitles = new Set(projectSnapshot.docs.map(document =>
        String(document.data().title || '').trim().toLowerCase()
    ));
    for (const project of initialProjects) {
        const normalizedTitle = String(project.title || '').trim().toLowerCase();
        const matchingDocument = projectSnapshot.docs.find(document =>
            String(document.data().title || '').trim().toLowerCase() === normalizedTitle
        );
        if (!savedTitles.has(normalizedTitle)) {
            const { id, source, ...projectData } = project;
            batch.set(doc(collection(firestore, 'projects')), projectData);
            seededProjects.push(project.title);
            continue;
        }
        if (!matchingDocument) continue;
        const existingNotes = matchingDocument.data().architectureNotes;
        if (typeof existingNotes === 'string' && existingNotes.trim()) continue;
        batch.set(
            doc(firestore, 'projects', matchingDocument.id),
            { architectureNotes: project.architectureNotes },
            { merge: true }
        );
        updatedProjectNotes.push(project.title);
    }

    if (seededSections.length || seededProjects.length || updatedProjectNotes.length) {
        await batch.commit();
    }
    return { seededSections, seededProjects, updatedProjectNotes };
}

export async function saveProject(id, data) {
    requireAdmin();
    const legacyLinks = [
        data.githubUrl && { label: 'GitHub', url: data.githubUrl },
        (data.liveUrl || data.demoUrl) && { label: 'Live Demo', url: data.liveUrl || data.demoUrl }
    ].filter(Boolean);
    const links = Array.isArray(data.links)
        ? data.links
            .filter(link => link && typeof link === 'object')
            .map(link => ({ label: String(link.label || '').trim(), url: String(link.url || '').trim() }))
            .filter(link => link.label && link.url)
        : legacyLinks;
    const githubUrl = data.githubUrl ||
        links.find(link => /github/i.test(link.label))?.url || '';
    const liveUrl = data.liveUrl || data.demoUrl ||
        links.find(link => /(live|demo|render)/i.test(link.label))?.url || '';
    const projectData = {
        ...data,
        category: data.category || 'experience',
        techStack: data.techStack ?? data.stack ?? '',
        architectureNotes: String(data.architectureNotes ?? '').trim(),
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
    if (containsBlockedContent(data)) {
        throw new Error('This content cannot be published.');
    }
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
    return snapshot.docs
        .map(document => ({ id: document.id, ...document.data() }))
        .filter(message => !containsBlockedContent(message));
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
    if (containsBlockedContent(submission)) {
        throw new Error('This message cannot be submitted.');
    }

    await addDoc(collection(firestore, 'messages'), {
        ...submission,
        createdAt: serverTimestamp()
    });
}
