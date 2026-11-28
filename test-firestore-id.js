import { initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';

const app = initializeApp({ projectId: 'test' });
const databaseId = "ai-studio-remixvaultassett-032ff56e-38fa-4580-a42f-5ac20982a1b1";
const db = getFirestore(app, databaseId);
console.log(db);
