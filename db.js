import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    getFirestore,
    orderBy,
    query,
    serverTimestamp,
    updateDoc
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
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

export const isFirebaseConfigured = () => true;

export async function loginAdmin() {
    const credential = await signInWithPopup(auth, new GoogleAuthProvider());
    if (credential.user.email !== adminEmail) {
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
    const snapshot = await getDocs(projectsQuery);
    return snapshot.docs.map(document => ({ id: document.id, ...document.data() }));
}

export async function getCertifications() {
    const snapshot = await getDocs(collection(firestore, 'certifications'));
    return snapshot.docs.map(document => ({ id: document.id, ...document.data() }));
}

export async function saveProject(id, data) {
    requireAdmin();
    if (id) {
        await updateDoc(doc(firestore, 'projects', id), data);
        return id;
    }
    const reference = await addDoc(collection(firestore, 'projects'), data);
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
