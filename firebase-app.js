import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, signInAnonymously, signInWithCustomToken, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
// Ensure deleteDoc is imported
import { getFirestore, collection, getDocs, addDoc, query, orderBy, doc, getDoc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ==========================================
//  PASTE YOUR FIREBASE CONFIG HERE 👇
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyBOd4FbQg20MGV6Moy10j3beeCmFgoazn8",
    authDomain: "blue-ice-website.firebaseapp.com",
    projectId: "blue-ice-website",
    storageBucket: "blue-ice-website.firebasestorage.app",
    messagingSenderId: "928464189864",
    appId: "1:928464189864:web:f724346e9115314a23059d"
};
// ==========================================

let auth, db;
try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    console.log("Firebase Initialized");
} catch (e) {
    console.warn("Firebase config missing or invalid.");
}

// --- GLOBAL STATE FOR NEW POST CREATOR ---
window.newPost = {
    markdownContent: '',
    coverImageBase64: '',
};

// --- NEW: INITIALIZATION WITH AUTH ---
async function initApp() {
    if (!auth) {
        // Fallback if auth not initialized (config missing)
        if(window.loadDynamicContent) window.loadDynamicContent();
        return;
    }

    try {
        // Check if we have a custom token from the environment (Immersive Canvas specific)
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
        } else {
            // Standard fallback: Anonymous auth ensures we have permissions to read public data
            await signInAnonymously(auth);  
        }
    } catch (e) {
        console.warn("Auto-auth failed (Check if Anonymous Auth is enabled in Firebase Console):", e);
    }

    // Load data ONLY after auth attempt
    if(window.loadDynamicContent) window.loadDynamicContent();
}

// --- AUTH FUNCTIONS ---
window.signInGoogle = async () => {
    if (!auth) return window.showMessage("Please configure Firebase first!", true);
    const provider = new GoogleAuthProvider();
    try {
        await signInWithPopup(auth, provider);
        window.showMessage("Signed in with Google!");
        window.showPage('home');
    } catch (error) { window.showMessage(error.message, true); }
};

window.signInEmail = async () => {
    if (!auth) {
        // Fallback Simulation
        window.currentUser = document.getElementById('login-email').value || "Guest";
        window.updateUIForLogin(window.currentUser);
        window.showMessage("Signed in as Guest (Offline Mode).");
        window.showPage('home');
        return;
    }
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-pass').value;
    try {
        await signInWithEmailAndPassword(auth, email, pass);
        window.showMessage("Signed in!");
        window.showPage('home');
    } catch (error) { window.showMessage(error.message, true); }
};

window.signUpEmail = async () => {
    if (!auth) return window.showMessage("Please configure Firebase first!", true);
    const email = document.getElementById('signup-email').value;
    const pass = document.getElementById('signup-pass').value;
    try {
        await createUserWithEmailAndPassword(auth, email, pass);
        window.showMessage("Account created and signed in!");
        window.showPage('home');
    } catch (error) { window.showMessage(error.message, true); }
};

window.performLogout = async () => {
    if (auth) {
        await signOut(auth);
        window.showMessage("Logged out successfully.");
    }
    else {
        window.currentUser = null;
        window.updateUIForLogout();
        window.showMessage("Logged out from guest session.");
    }
};

window.resetPassword = async () => {
    if(!auth || !auth.currentUser) return window.showMessage("You must be logged in to reset password.", true);
    const email = auth.currentUser.email;
    if(!email) return window.showMessage("No email found.", true);

    // Firebase can only reset passwords for Email/Password users, not Google/Anonymous
    if (auth.currentUser.providerData.some(p => p.providerId === 'password')) {
        try {
            await sendPasswordResetEmail(auth, email);
            window.showMessage(`Password reset email sent to ${email}`);
        } catch(e) {
            window.showMessage("Error sending email: " + e.message, true);
        }
    } else {
        window.showMessage("Password reset is only available for accounts created with Email/Password.", true);
    }
}

// --- DYNAMIC CONTENT FETCHING ---
window.loadDynamicContent = async () => {
    if (!db) {
        console.log("Using static fallback data.");
        window.renderProjects(window.staticProjectData);
        window.renderBlogFeed(window.staticBlogPosts);
        return;
    }

    try {
        // Projects
        const projSnapshot = await getDocs(query(collection(db, "projects")));
        const projects = projSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Blog Posts
        const blogSnapshot = await getDocs(query(collection(db, "posts"), orderBy("date", "desc")));
        const posts = blogSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Set live data array (important for comment lookups)
        window.liveBlogPosts = posts; 

        // If DB empty, fallback to static
        if(posts.length === 0 && projects.length === 0) {
              console.log("DB is empty. Falling back to static data.");
              window.renderProjects(window.staticProjectData);
              window.renderBlogFeed(window.staticBlogPosts);
        } else {
              console.log("Loading data from Firebase.");
              window.renderProjects(projects);
              window.renderBlogFeed(posts);
        }

        // Deep Link Check for Blog Posts (Post-Data Load)
        // This ensures that if the user linked directly to a blog post, we open it now that data is ready.
        // We check storage here too in case load event hasn't fired yet
        const rPath = sessionStorage.getItem('redirectPath'); 
        const currentPath = rPath ? rPath : window.location.pathname;

        if (currentPath.includes('/blog/') && window.openReader) {
            const parts = currentPath.split('/blog/');
            if (parts[1]) {
                 // Use a small timeout to allow the DOM list to render first (though openReader hides it)
                 setTimeout(() => window.openReader(parts[1]), 100);
            }
        }

    } catch (e) {
        console.error("Error fetching data:", e);
        // Fallback
        window.renderProjects(window.staticProjectData);
        window.renderBlogFeed(window.staticBlogPosts);
    }
};

// Function to fetch comments for a specific post
window.fetchComments = async (postId) => {
    if (!db || !postId || postId.startsWith('static_')) return [];

    try {
        const commentsRef = collection(db, "posts", postId, "comments");
        // Fetch comments ordered by timestamp
        const commentsSnapshot = await getDocs(query(commentsRef, orderBy("timestamp", "asc")));

        return commentsSnapshot.docs.map(doc => {
            const data = doc.data();
            // Format timestamp
            const time = data.timestamp ? new Date(data.timestamp).toLocaleString() : 'N/A';
            return { ...data, time: time };
        });

    } catch(e) {
        console.error(`Error fetching comments for post ${postId}:`, e);
        return [];
    }
}

// --- ADMIN TOOL: UPLOAD STATIC TO DB (FIXED FOR UPDATES) ---
window.module_uploadStaticToFirebase = async () => {
    if (!db) return window.showMessage("Database not connected.", true);

    try {
        let uploadCount = 0;

        // Helper to create a clean ID from title for Projects
        const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_+|_+$)/g, '');

        // 1. Upload/Update Projects (Using slugified title as document ID)
        for (const p of window.staticProjectData) {
            const docId = slugify(p.title);
            // setDoc with merge: true updates existing document or creates new one
            await setDoc(doc(db, "projects", docId), p, { merge: true }); 
            uploadCount++;
        }

        // 2. Upload/Update Blogs (Using the explicit 'id' field as document ID)
        for (const b of window.staticBlogPosts) {
            // Posts MUST have a unique ID defined in the static array to avoid duplication.
            if (!b.id) continue; 
            const { id, comments, ...postData } = b;  
            // Use the post ID as the document ID
            await setDoc(doc(db, "posts", id), postData, { merge: true }); 
            uploadCount++;
        }

        window.showMessage(`Database Sync Complete! (${uploadCount} items uploaded/updated). Please refresh the page to load the live data.`, false);
    } catch (e) {
        window.showMessage("Error uploading: " + e.message, true);
    }
};

// --- ADMIN TOOL: DELETE STATIC DATA FROM DB (NEW) ---
window.module_deleteStaticDataFromFirebase = async () => {
    if (!db) return window.showMessage("Database not connected.", true);

    try {
        let deleteCount = 0;
        const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_+|_+$)/g, '');

        // 1. Delete Projects
        for (const p of window.staticProjectData) {
            const docId = slugify(p.title);
            await deleteDoc(doc(db, "projects", docId)); 
            deleteCount++;
        }

        // 2. Delete Blogs
        for (const b of window.staticBlogPosts) {
            if (!b.id) continue; 
            await deleteDoc(doc(db, "posts", b.id)); 
            deleteCount++;
        }

        window.showMessage(`Database Cleanup Complete! (${deleteCount} static items deleted). Please refresh the page to see the clean list.`, false);
    } catch (e) {
        window.showMessage("Error deleting data: " + e.message, true);
    }
};


// --- ADMIN CONFIRM WRAPPER (Update for Upload) ---
window.confirmUpload = () => {
    window.showConfirmation("This will upload all static blogs and projects to your database, updating existing entries with matching IDs. Continue?", async (result) => {
        if (result) {
            await window.module_uploadStaticToFirebase();
        } else {
            window.showMessage("Upload cancelled.", true);
        }
    });
}

// --- ADMIN CONFIRM WRAPPER (NEW for Deletion) ---
window.confirmDeletion = () => {
     window.showConfirmation("WARNING: This will permanently delete ALL static data posts and projects from your Firebase database. Are you sure you want to delete?", async (result) => {
        if (result) {
            await window.module_deleteStaticDataFromFirebase();
        } else {
            window.showMessage("Deletion cancelled.", true);
        }
    });
}

// --- NEW ADMIN GUI UPLOAD LOGIC ---

// Helper function to compress image on client-side before base64
function compressImage(file, maxWidth, maxHeight, quality) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = event => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width > height) {
                    if (width > maxWidth) {
                        height *= maxWidth / width;
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width *= maxHeight / height;
                        height = maxHeight;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = error => reject(error);
        };
        reader.onerror = error => reject(error);
    });
}

window.compressImage = compressImage;

window.uploadNewPostViaGUI = async () => {
    if (!db) return window.showMessage("Database not connected.", true);
    if (!window.authUser || window.authUser.email !== 'archan.s.bhatt@gmail.com') return window.showMessage("Permission Denied: Admin only.", true);

    const title = document.getElementById('new-post-title').value.trim();
    const id = document.getElementById('new-post-id').value.trim();
    const categorySelect = document.getElementById('new-post-category');
    const category = categorySelect.value || 'Uncategorized';
    const excerpt = document.getElementById('new-post-excerpt').value.trim() || 'No excerpt provided.';
    const image = window.newPost.coverImageBase64;
    const content = window.newPost.markdownContent;

    if (!title || !id || !content) {
        return window.showMessage("Title, Unique ID, and Markdown Content are required.", true);
    }
    if (id.includes(' ')) {
        return window.showMessage("Unique ID cannot contain spaces.", true);
    }
    if (!image) {
        return window.showMessage("Please upload a cover image.", true);
    }

    // Check if the ID already exists in the live data to warn the user
    if (window.liveBlogPosts.some(p => p.id === id)) {
        const overwrite = await window.showConfirmation("Warning: A post with this ID already exists. Overwrite?", async (result) => result);
        if (!overwrite) return;
    }

    const postData = {
        id: id,
        title: title,
        date: new Date().toISOString().substring(0, 10), // YYYY-MM-DD
        category: category,
        excerpt: excerpt,
        image: image, // Base64 image data
        content: content,
    };

    try {
        // Use the provided ID as the document name
        await setDoc(doc(db, "posts", id), postData);

        // Clear GUI inputs after successful upload
        document.getElementById('new-post-title').value = '';
        document.getElementById('new-post-id').value = '';
        categorySelect.selectedIndex = 0; // Reset to default
        document.getElementById('new-post-excerpt').value = '';
        document.getElementById('cover-image-preview').src = '';
        document.getElementById('cover-image-preview').style.display = 'none';
        document.getElementById('cover-image-status').innerText = 'Click or drag/drop Cover Image (.png, .jpg)';
        document.getElementById('markdown-content-preview').value = '';
        document.getElementById('markdown-content-preview').style.display = 'none';
        document.getElementById('markdown-status').innerText = 'Click or drag/drop Markdown File (.md)';
        window.newPost.coverImageBase64 = '';
        window.newPost.markdownContent = '';

        window.showMessage(`Post "${title}" published successfully! Refresh to see it live.`, false);
    } catch (e) {
        console.error("Error publishing post via GUI:", e);
        window.showMessage(`Failed to publish: ${e.message}`, true);
    }
};

window.uploadNewProjectViaGUI = async () => {
    if (!db) return window.showMessage("Database not connected.", true);
    if (!window.authUser || window.authUser.email !== 'archan.s.bhatt@gmail.com') {
        return window.showMessage("Permission Denied: Admin only.", true);
    }

    const title = document.getElementById('new-proj-title').value.trim();
    const rawId = document.getElementById('new-proj-id').value.trim();
    const tag = document.getElementById('new-proj-tag').value.trim();
    const orderRaw = document.getElementById('new-proj-order').value.trim();
    const videoID = document.getElementById('new-proj-videoid').value.trim();
    const url = document.getElementById('new-proj-url').value.trim();
    const githubUrl = document.getElementById('new-proj-github').value.trim();
    const description = document.getElementById('new-proj-desc').value.trim();

    if (!title || !description) {
        return window.showMessage("Project Title and Description are required.", true);
    }

    const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_+|_+$)/g, '');
    const docId = (rawId ? rawId.replace(/\s+/g, '_') : slugify(title));
    if (!docId) {
        return window.showMessage("Could not generate a valid Document ID.", true);
    }

    const projData = { title, description };
    if (tag) projData.tag = tag;
    if (orderRaw !== '' && !Number.isNaN(Number(orderRaw))) projData.order = Number(orderRaw);
    if (videoID) projData.videoID = videoID;
    if (url) projData.url = url;
    if (githubUrl) projData.githubUrl = githubUrl;

    try {
        await setDoc(doc(db, "projects", docId), projData, { merge: true });

        ['new-proj-title', 'new-proj-id', 'new-proj-tag', 'new-proj-order', 'new-proj-videoid', 'new-proj-url', 'new-proj-github', 'new-proj-desc']
            .forEach(fid => { document.getElementById(fid).value = ''; });

        window.showMessage(`Project "${title}" published to Firestore!`, false);
        if (window.loadDynamicContent) await window.loadDynamicContent();
    } catch (e) {
        console.error("Error publishing project via GUI:", e);
        window.showMessage(`Failed to publish project: ${e.message}`, true);
    }
};

// --- AUTH LISTENER ---
if (auth) {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            const name = user.displayName || user.email.split('@')[0];
            window.currentUser = name;
            // Expose auth user for dashboard logic
            window.authUser = user;  
            window.updateUIForLogin(user.email);
        } else {
            window.currentUser = null;
            window.authUser = null;
            window.updateUIForLogout();
        }
    });
}

window.updateUIForLogin = (email) => {
    document.getElementById('nav-login-btn').innerText = "Account";
    document.getElementById('view-login').style.display = 'none';
    document.getElementById('view-signup').style.display = 'none';
    document.getElementById('view-profile').style.display = 'block';
    document.getElementById('profile-email').innerText = email;

    // Logic for Admin vs User
    if (email === 'archan.s.bhatt@gmail.com') {
        document.getElementById('admin-panel').style.display = 'block';
        document.getElementById('user-dashboard').style.display = 'none';
    } else {
        document.getElementById('admin-panel').style.display = 'none';
        document.getElementById('user-dashboard').style.display = 'block';
    }

    if(window.updateCommentFormVisibility) window.updateCommentFormVisibility();
}

window.updateUIForLogout = () => {
    document.getElementById('nav-login-btn').innerText = "Login";
    document.getElementById('view-login').style.display = 'block';
    document.getElementById('view-profile').style.display = 'none';
    if(window.updateCommentFormVisibility) window.updateCommentFormVisibility();
}

// Start App
initApp();

// --- COMMENT SUBMISSION (FIXED: Moved into Module scope for Firebase access) ---
window.submitComment = async () => {
    const txt = document.getElementById('new-comment-text').value;

    if (!db) return window.showMessage("Database not connected. Comment not saved.", true);
    if (!window.currentUser || (window.authUser && window.authUser.isAnonymous)) return window.showMessage("Please log in with a registered account to post comments.", true);
    if (!window.currentPostId || window.currentPostId.startsWith('static_')) return window.showMessage("Cannot comment on static posts. Please upload posts to Firebase first.", true);

    const text = txt.trim();
    if (!text) return;

    try {
        const postRef = doc(db, "posts", window.currentPostId);
        const commentsCollectionRef = collection(postRef, "comments");

        await addDoc(commentsCollectionRef, {
            user: window.currentUser,
            text: text,
            timestamp: new Date().toISOString(), // Use client timestamp for simple sorting
            userId: window.authUser.uid
        });

        document.getElementById('new-comment-text').value = "";

        // --- INSTANT UI UPDATE ---
        // Fetch and re-render the comments immediately to show the new one
        // We rely on the function being available in the window scope from the lower script
        const freshComments = await window.fetchComments(window.currentPostId);
        const post = window.liveBlogPosts.find(p => p.id === window.currentPostId);
        if(post) post.comments = freshComments; // Update the stored version
        window.renderComments(post);

        window.showMessage("Comment posted successfully!");

    } catch (e) {
        console.error("Error saving comment:", e);
        window.showMessage("Failed to save comment. Check Firebase rules to allow writes to posts/{postId}/comments.", true);
    }
};

// --- EXPORT COMPRESS FUNCTION FOR USE IN LOWER SCRIPT ---
// We attach it to window so the non-module script can call it if needed, 
// though currently the handler logic is in the non-module script below, 
// calling a promise there.
// ACTUALLY, the handlers below need access to 'readFile' logic.
// It is better to keep the file reading logic in the non-module script below 
// but the 'compressImage' relies on standard canvas API, so we can define it in the non-module script.
