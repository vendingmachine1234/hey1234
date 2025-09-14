// Since firebase is loaded from CDN, we need to declare the global variable.
declare const firebase: any;
import type { RoomInfo, BookingActivity, SignupActivity, ChatActivity, SignupDetails } from '../types';

const firebaseConfig = {
    apiKey: "AIzaSyBo41yfxA-XuM4nF4ISYW2_B5qTSW45AtY",
    authDomain: "vending-31018.firebaseapp.com",
    databaseURL: "https://vending-31018-default-rtdb.us-central1.firebasedatabase.app",
    projectId: "vending-31018",
    storageBucket: "vending-31018.appspot.com",
    messagingSenderId: "538188463039",
    appId: "1:538188463039:web:bcd57f6cbe2319301f3f0a"
};

let database: any;
let auth: any;

const initializeFirebaseSDKs = () => {
    if (database && auth) {
        return;
    }

    if (typeof firebase === 'undefined') {
        console.error("Firebase SDK not loaded. Make sure the script tags are in your index.html");
        return;
    }

    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    database = firebase.database();
    auth = firebase.auth();
};

export const initializeFirebase = () => {
    initializeFirebaseSDKs(); // Eagerly initialize on app start
};

const getDB = () => {
    if (!database) initializeFirebaseSDKs();
    return database;
}

const getAuth = () => {
    if(!auth) initializeFirebaseSDKs();
    return auth;
}

// --- Firebase Auth Functions ---
export const onAuthStateChangedListener = (callback: (user: any) => void) => {
    const authInstance = getAuth();
    if (!authInstance) return () => {};
    return authInstance.onAuthStateChanged(callback);
}

export const signInWithEmail = async (email: string, password: string) => {
    const authInstance = getAuth();
    if (!authInstance) throw new Error("Firebase Auth not initialized");
    return authInstance.signInWithEmailAndPassword(email, password);
}

export const signUpWithEmail = async (email: string, password: string) => {
    const authInstance = getAuth();
    if (!authInstance) throw new Error("Firebase Auth not initialized");
    return authInstance.createUserWithEmailAndPassword(email, password);
}

export const signOutUser = async () => {
    const authInstance = getAuth();
    if (!authInstance) return;
    await authInstance.signOut();
}

// --- Generic Helper Functions ---

const firebaseObjectToArray = (snapshot: any, dateFields: string[] = ['timestamp']) => {
    if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.keys(data).map(key => {
            const item = { ...data[key], id: key };
            dateFields.forEach(field => {
                if (item[field] && typeof item[field] === 'string') {
                    item[field] = new Date(item[field]);
                }
            });
            return item;
        });
    }
    return [];
};

const prepareDataForFirebase = (data: any, dateFields: string[] = ['timestamp']) => {
    const preparedData = { ...data };
    dateFields.forEach(field => {
        if (preparedData[field] instanceof Date) {
            preparedData[field] = preparedData[field].toISOString();
        }
    });
    delete preparedData.id; // Don't save the client-side id in the database object
    return preparedData;
};

const listenToData = (path: string, callback: (data: any[]) => void) => {
    const db = getDB();
    if (!db) return () => {};
    const dataRef = db.ref(path);
    const listener = (snapshot: any) => {
        const dataArray = firebaseObjectToArray(snapshot);
        callback(dataArray);
    };
    dataRef.on('value', listener);
    return () => dataRef.off('value', listener); // Return a cleanup function
};

const saveData = async (path: string, data: any) => {
    const db = getDB();
    if (!db) throw new Error("Firebase not initialized");
    const dataRef = db.ref(path).push();
    await dataRef.set(prepareDataForFirebase(data));
    return dataRef.key;
};

const updateData = async (path: string, id: string, updates: any) => {
    const db = getDB();
    if (!db) throw new Error("Firebase not initialized");
    await db.ref(`${path}/${id}`).update(prepareDataForFirebase(updates));
};

const deleteData = async (path: string, id: string) => {
    const db = getDB();
    if (!db) throw new Error("Firebase not initialized");
    await db.ref(`${path}/${id}`).remove();
};


// --- Specific Data Functions ---

// Listeners
export const listenToBookings = (callback: (data: BookingActivity[]) => void) => listenToData('bookings', callback);
export const listenToSignups = (callback: (data: SignupActivity[]) => void) => listenToData('signups', callback);
export const listenToChats = (callback: (data: ChatActivity[]) => void) => listenToData('chats', callback);

// Bookings
export const saveBooking = (data: Omit<BookingActivity, 'id'>) => saveData('bookings', data);
export const updateBooking = (id: string, updates: Partial<BookingActivity>) => updateData('bookings', id, updates);
export const deleteBooking = (id: string) => deleteData('bookings', id);

// Signups
export const saveSignup = (data: Omit<SignupActivity, 'id' | 'details'> & { details: Omit<SignupDetails, 'password'>}) => saveData('signups', data);
export const updateSignup = (id: string, updates: Partial<SignupActivity>) => updateData('signups', id, updates);
export const deleteSignup = (id: string) => deleteData('signups', id);

export const getUserProfileByEmail = async (email: string): Promise<SignupActivity | null> => {
    const db = getDB();
    if (!db) return null;
    const signupsRef = db.ref('signups');
    const snapshot = await signupsRef.orderByChild('details/email').equalTo(email.toLowerCase().trim()).once('value');
    if (snapshot.exists()) {
        const users = snapshot.val();
        const userId = Object.keys(users)[0];
        const userData = users[userId];
        return {
            ...userData,
            id: userId,
            timestamp: new Date(userData.timestamp)
        };
    }
    return null;
};


// Chats
export const saveChat = (data: Omit<ChatActivity, 'id'>) => saveData('chats', data);
export const updateChat = (id: string, updates: Partial<ChatActivity>) => updateData('chats', id, updates);


// --- Static Data (Logo, Destinations, etc.) ---

export const saveLogoToDB = async (logoUrl: string): Promise<void> => {
    const db = getDB();
    if (!db) return;
    try {
        await db.ref('logo/url').set(logoUrl);
    } catch (error) {
        console.error("Error saving logo to Firebase:", error);
    }
};

export const getLogoFromDB = async (): Promise<string | null> => {
    const db = getDB();
    if (!db) return null;
    const snapshot = await db.ref('logo/url').once('value');
    return snapshot.exists() ? snapshot.val() : null;
};

export const saveDestinationsToDB = async (destinations: any[]): Promise<void> => {
    const db = getDB();
    if (!db) return;
    try {
        await db.ref('destinations').set(destinations);
    } catch (error) {
        console.error("Error saving destinations to Firebase:", error);
    }
};

export const getDestinationsFromDB = async (): Promise<any[] | null> => {
    const db = getDB();
    if (!db) return null;
    const snapshot = await db.ref('destinations').once('value');
    return snapshot.exists() ? snapshot.val() : null;
};

export const saveHeroImageToDB = async (imageUrl: string): Promise<void> => {
    const db = getDB();
    if (!db) return;
    try {
        await db.ref('heroImage/url').set(imageUrl);
    } catch (error) {
        console.error("Error saving hero image to Firebase:", error);
    }
};

export const getHeroImageFromDB = async (): Promise<string | null> => {
    const db = getDB();
    if (!db) return null;
    const snapshot = await db.ref('heroImage/url').once('value');
    return snapshot.exists() ? snapshot.val() : null;
};

export const saveBirrellsLogoToDB = async (logoUrl: string): Promise<void> => {
    const db = getDB();
    if (!db) return;
    try {
        await db.ref('birrellsLogo/url').set(logoUrl);
    } catch (error) {
        console.error("Error saving Birrells logo to Firebase:", error);
    }
};

export const getBirrellsLogoFromDB = async (): Promise<string | null> => {
    const db = getDB();
    if (!db) return null;
    const snapshot = await db.ref('birrellsLogo/url').once('value');
    return snapshot.exists() ? snapshot.val() : null;
};

export const saveMapImageUrlToDB = async (imageUrl: string): Promise<void> => {
    const db = getDB();
    if (!db) return;
    try {
        await db.ref('mapImage/url').set(imageUrl);
    } catch (error) {
        console.error("Error saving map image to Firebase:", error);
    }
};

export const getMapImageUrlFromDB = async (): Promise<string | null> => {
    const db = getDB();
    if (!db) return null;
    const snapshot = await db.ref('mapImage/url').once('value');
    return snapshot.exists() ? snapshot.val() : null;
};

export const saveRoomDetailsToDB = async (rooms: RoomInfo[]): Promise<void> => {
    const db = getDB();
    if (!db) return;
    try {
        await db.ref('roomDetails').set(rooms);
    } catch (error) {
        console.error("Error saving room details to Firebase:", error);
    }
};

export const getRoomDetailsFromDB = async (): Promise<RoomInfo[] | null> => {
    const db = getDB();
    if (!db) return null;
    const snapshot = await db.ref('roomDetails').once('value');
    return snapshot.exists() ? snapshot.val() : null;
};