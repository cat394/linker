import { dev } from '$app/environment';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';

const firebaseConfig = {
	apiKey: 'AIzaSyBQmXSVUO6OWgwnbOkB20EihcKdxwevDX4',
	authDomain: 'thinking-d8d13.firebaseapp.com',
	projectId: 'thinking-d8d13',
	storageBucket: 'thinking-d8d13.firebasestorage.app',
	messagingSenderId: '836622606047',
	appId: '1:836622606047:web:0e3aace3f83ba294af536a'
};

function get_firebase() {
	const initialized = getApps().length > 0;
	const app = initialized ? getApp() : initializeApp(firebaseConfig);
	const auth = getAuth(app);
	const firestore = getFirestore(app);
	const storage = getStorage(app);
	const functions = getFunctions(app);

	return { app, auth, firestore, storage, functions };
}

const { auth, firestore, storage, functions } = get_firebase();

(function connect_emulators() {
	if (dev) {
		console.info('🔥 Firebase エミュレーターへ接続しています・・・');
		connectAuthEmulator(auth, 'http://localhost:9099');
		connectFirestoreEmulator(firestore, 'localhost', 8080);
		connectStorageEmulator(storage, 'localhost', 9199);
		connectFunctionsEmulator(functions, 'localhost', 5001);
		console.info('🔥 Firebase エミュレーターへの接続が完了しました。');
	}
})();

export { get_firebase };
