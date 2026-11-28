import { initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';

const app = initializeApp({ projectId: 'test' });
const db = getFirestore(app, "mydb");
console.log(db);
