import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
    addDoc,
    collection,
    getDocs,
    getFirestore,
    orderBy,
    query,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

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

export const isFirebaseConfigured = () => true;

export async function getProjects() {
    const projectsQuery = query(
        collection(firestore, 'projects'),
        orderBy('order', 'asc')
    );
    const snapshot = await getDocs(projectsQuery);
    return snapshot.docs.map(document => ({ id: document.id, ...document.data() }));
}

export async function getCertifications() {
    const snapshot = await getDocs(collection(firestore, 'certifications'));
    return snapshot.docs.map(document => ({ id: document.id, ...document.data() }));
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
