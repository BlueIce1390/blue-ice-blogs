        // --- 1. GLOBAL STATE & UTILITIES ---
        window.currentPostId = null; // Changed to window property for module access
        window.liveBlogPosts = []; // Will hold DB posts
        let globalConfirmCallback = null;

        // Allowed paths for URL routing
        const VALID_ROUTES = ['home', 'projects', 'blog', 'contact', 'login'];

        // Message/Alert replacement
        window.showMessage = (text, isError = false) => {
            const box = document.getElementById('message-box');
            box.innerText = text;
            box.style.background = isError ? 'var(--error-red)' : 'var(--accent-blue)';
            box.style.display = 'block';
            box.style.opacity = '1';
            setTimeout(() => {
                box.style.opacity = '0';
                setTimeout(() => box.style.display = 'none', 500);
            }, 3000);
        }

        // Confirm replacement
        window.showConfirmation = (message, callback) => {
            globalConfirmCallback = callback;
            document.getElementById('confirm-message').innerText = message;
            document.getElementById('confirm-modal').style.display = 'flex';
        }

        window.confirmCallback = (result) => {
            document.getElementById('confirm-modal').style.display = 'none';
            if (globalConfirmCallback) {
                globalConfirmCallback(result);
            }
            globalConfirmCallback = null;
        }

        // STATIC FALLBACK DATA (Used if DB is empty or offline)
        window.staticProjectData = [
            {
                order: 1,
                tag: "STEM • Manim Course",
                title: "Physics II (Electricity & Magnetism) Explained in Less Than 3 Hours",
                description: "A complete ~2h42m visual college Electromagnetism course featuring 44 custom Python/Manim 2D & 3D animations — from electric charge and Gauss's Law to circuits, magnetism, induction, AC resonance, Maxwell's equations, and electromagnetic waves.",
                videoID: "AyXNwB5SGcw"
            },
            {
                order: 2,
                tag: "NASA Space Apps • Python & Web",
                title: "Earth System Trend Detective (NASA Space Apps 2026)",
                description: "Interactive climate dashboard fusing 45 years of NASA POWER satellite reanalysis (MERRA-2, GLDAS, CERES) with 15 years of NOAA Sacramento & Folsom ground-station records to uncover opposing local climate trends.",
                url: "https://blueice1390.github.io/Space-Apps-Trend-Detective-/",
                githubUrl: "https://github.com/BlueIce1390/Space-Apps-Trend-Detective-"
            },
            {
                order: 3,
                title: "Opera GX - Youtube's Worst Sponsor",
                description: "My most popular video by far (600k+ views). I covered the shady marketing tactics of Opera and exposed their \"privacy\" claims.",
                videoID: "KT0KmjYrSzA"
            },
            {
                order: 4,
                title: "Youtube's Insane Bot Problem (UTTP)",
                description: "This video covers the UTTP, a troll group that lurks and posts horrible things in youtube comments.",
                videoID: "_9ZgBb57zAs"
            },
            {
                order: 5,
                title: "The End of the Internet is Here.",
                description: "How ID verification, data collection, and AI slop are all contributing to the decline of the internet",
                videoID: "9su-BR-J9aM"
            },
            {
                order: 6,
                title: "How to run Linux on your school chromebook! (Shimboot)",
                description: "A different type of video posted on another channel—in this video I gave a tutorial of a popular project called Shimboot and guided users how to use it on their chromebook",
                videoID: "v327np19RXg"
            }
        ];

        window.staticBlogPosts = [
            // --- NEW POST TEMPLATE (COPY ME!) ---
            {
                id: "static_3", // ⬅️ CHANGE THIS ID (e.g., to static_4, static_5, etc.)
                title: "My Next Great Video Idea", 
                date: "2026-01-01", 
                category: "Creative", // CHANGE ME
                excerpt: "Planning out the script and visuals for the upcoming video essay.", // CHANGE ME

                // 1. COVER IMAGE: Paste a direct image link here (removes emoji icon in blog list and sets header image in reader)
                image: "https://placehold.co/600x400/22d3ee/020617?text=VIDEO+PLANNING", 

                // 2. CONTENT: Use Markdown inside these backticks
                content: `
# Video Planning: The Script Breakdown

This is where I map out the structure for my upcoming video essay. I prefer using **Markdown** because it lets me focus on the ideas without worrying about HTML tags.

## The Three Core Segments

I'll break the video into three parts:

1.  **Introduction:** Hook the viewer quickly (first 30 seconds).
2.  **Analysis:** Deep dive into the main topic and provide evidence.
3.  **Conclusion:** Summarize key themes and hint at the next project.

### Visualizing the Setup

Here's a concept image for the title card:
![Title Card Concept](https://placehold.co/800x400/3b82f6/fff?text=TITLE+CARD+CONCEPT)

> "The first draft is always about getting the ideas out. The second draft is when the magic happens."

I plan to spend all of next week perfecting the voiceover script. Stay tuned!
        `
            }, 
            // --- TUTORIAL POST (HOW TO USE MARKDOWN & IMAGES) ---
            {
                id: "static_0", 
                title: "How to Write in Markdown", 
                date: "2025-12-11",
                category: "Guide",
                excerpt: "Learn how to format your posts easily with Markdown!",

                // --- HOW TO CHANGE COVER IMAGE ---
                // 1. Find the 'image' line below.
                // 2. Paste your image link inside the quotes "..."
                // 3. If you want an emoji instead, remove this line and use emoji: "😎"
                image: "https://placehold.co/600x400/2563eb/fff?text=Markdown+Tutorial", 

                // --- WRITING IN MARKDOWN ---
                // You can now use simple symbols!
                content: `
# This is a Main Heading
## This is a Subheading

You can write normal text here. It is **much easier** than writing HTML tags.

### Lists are easy:
- Item one
- Item two
- Item three

### Adding Images
Just use this format: 
![Image Description](https://placehold.co/600x300/0891b2/fff?text=Markdown+Image+Example)

### Quotes
> "This is a blockquote. It looks stylish automatically."

Happy writing!
                `,
                comments: []
            },

            // --- YOUR NEW POST (CLEANED) ---
            {
                id: "turning17", 
                title: "Turning 17 years old——my thoughts and experiences so far",  
                date: "2025-12-11",
                category: "Personal",
                excerpt: "What I think of so far in my life",

                // The image link you provided:
                image: "https://digitalsynopsis.com/wp-content/uploads/2017/12/funny-agency-life-creative-designer-copywriter-memes-1.jpg", 

                content: `
# Life at Seventeen

## Thoughts on School and Work

You can write normal text here. It is **much easier** than writing HTML tags.

### Current Challenges:
- Time management
- Balancing college workload
- Finding the next big video topic

### Inspiration
Here is a fun image I found about creative life: 
![Agency Life Meme](https://digitalsynopsis.com/wp-content/uploads/2017/12/funny-agency-life-creative-designer-copywriter-memes-1.jpg)

### Next Steps
My next big focus will be on the 'Creative' video idea outlined in my previous post (static\_3).
                `,
                comments: []
            }
        ];

        // REDUCED TO 13 IMAGES
        const marqueeImages = [
            "image1.jpg", "image2.jpg", "image3.jpg", "image4.jpg", "image5.jpg",
            "image6.jpg", "image7.jpg", "image8.jpg", "image9.jpg", "image10.jpg",
            "image11.jpg", "image12.jpg", "image13.jpg"
        ];

        // --- 2. UTILS & UI ---
        function toggleAuthView(view) {
            document.getElementById('view-login').style.display = (view === 'login' ? 'block' : 'none');
            document.getElementById('view-signup').style.display = (view === 'signup' ? 'block' : 'none');
        }

        function toggleTheme() {
            const body = document.body;
            const btn = document.querySelector('.theme-toggle-btn');
            if (body.getAttribute('data-theme') === 'dark') {
                body.removeAttribute('data-theme');
                btn.innerHTML = '☾';
                localStorage.setItem('theme', 'light');
            } else {
                body.setAttribute('data-theme', 'dark');
                btn.innerHTML = '☀';
                localStorage.setItem('theme', 'dark');
            }
        }

        // --- NEW: DEDICATED BACK FUNCTION ---
        // Forces the reader to close and resets URL, avoiding router logic issues
        window.goBackToJournal = () => {
            closeReader();
            // Update URL to /blog
            history.pushState({ id: 'blog' }, '', '/blog');
            // Ensure visual state is correct (highlight nav, etc) without pushing history again
            showPage('blog', false); 
            // Scroll to top of list
            window.scrollTo({top:0, behavior:'smooth'});
        }

        function showPage(id, updateHistory = true) {

            // Validate and determine the final route ID
            let routeId = id;

            // Check if the path is /blog/postID, if so, the container is 'blog'
            const pathParts = id.split('/');
            if (pathParts.length > 1 && pathParts[0] === 'blog') {
                routeId = 'blog';
            } else if (!VALID_ROUTES.includes(id)) {
                routeId = 'home';
            }

            // --- OPTIMIZED TRANSITION LOGIC ---
            // Check if we are already viewing this section (e.g., clicking "Back to Journal" while on "Blog")
            const currentSection = document.querySelector('.page-section.active');
            const isSameSection = currentSection && currentSection.id === routeId;

            if (!isSameSection) {
                // Only run the fade-in animation/scroll if we are changing pages
                window.scrollTo({top:0, behavior:'smooth'});
                document.querySelectorAll('.page-section').forEach(p => p.classList.remove('active'));
                // Delay to allow CSS animation to trigger properly
                setTimeout(() => document.getElementById(routeId).classList.add('active'), 50);
            }

            document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
            const navId = VALID_ROUTES.includes(routeId) ? routeId : 'home';
            const link = document.getElementById('nav-'+navId);
            if(link) link.classList.add('active');

            // Update URL using History API
            if (updateHistory) {
                // If the user clicked a link (e.g., 'projects'), we update the path
                let path = (id === 'home' ? '/' : '/' + id);
                history.pushState({ id: routeId }, '', path);
            }

            // --- FIXED: READER CLOSING LOGIC ---
            // If we navigate to the main 'blog' page (not a specific post), close the reader.
            if (id === 'blog' || routeId !== 'blog') {
                 closeReader();
            }
        }

        // Function run on initial load or browser navigation (back/forward)
        function handleInitialRoute() {
            // *** FIX: Check for redirected path from 404.html first ***
            const redirectedPath = sessionStorage.getItem('redirectPath');
            sessionStorage.removeItem('redirectPath'); // Clear it immediately

            // Use redirected path if present, otherwise use current window location
            let path = redirectedPath ? redirectedPath.substring(1) : window.location.pathname.substring(1);

            // Handle cases where path is a GitHub project sub-directory path (e.g. /my-repo/projects)
            // This logic is safer if the site is not hosted on a custom domain/root user page
            if (path.includes('/') && path.split('/').length > 1) {
                 // Assumes first segment is the repo name if not in a user/org root repo
                 // For now, we rely on the host handling the path correctly after the root is loaded.
            }

            // Clean leading/trailing slashes for robust matching
            const cleanPath = path.replace(/^\/+|\/+$/g, '');
            const pathSegments = cleanPath.split('/');

            let routeId;

            // --- DEFENSIVE ROUTE RESOLUTION FIX ---
            // If the path is empty or equivalent to the root path (""), explicitly set routeId to 'home'.
            if (cleanPath === "") {
                routeId = 'home';
            } else {
                routeId = pathSegments[0];
            }

            if (VALID_ROUTES.includes(routeId)) {
                // IMPORTANT: The second argument is false, so showPage does NOT push a new URL
                showPage(routeId, false); 

                // Handle deep link into blog post (e.g., /blog/post_id)
                // Note: Actual reader opening is now also handled in loadDynamicContent to catch async data
                if (routeId === 'blog' && pathSegments.length > 1 && pathSegments[1]) {
                    // Try opening specific post if an ID is present (if data is ready)
                    openReader(pathSegments[1]);  
                }
            } else {
                // If the route is not valid (e.g., a file that doesn't exist, or just the repo name)
                showPage('home', false); 
            }
        }

        // Listen for browser back/forward buttons
        window.addEventListener('popstate', (e) => {
               handleInitialRoute();
        });


        function copyText(text) {
            // Using modern clipboard API which works on HTTPS/secure contexts
            navigator.clipboard.writeText(text)
                .then(() => window.showMessage("Copied!"))
                .catch(() => {
                    // Fallback to manual copy (or use execCommand, but it's deprecated)
                    window.showMessage("Manual Copy: " + text, true);
                });
        }

        function calculateReadStats(htmlContent) {
            const text = htmlContent.replace(/<[^>]*>?/gm, '');
            const wordCount = text.trim().split(/\s+/).length;
            const readTime = Math.ceil(wordCount / 200);
            return { count: wordCount, time: readTime };
        }

        function escapeHtml(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        // --- 3. RENDERERS ---
        window.renderProjects = (projects) => {
            const grid = document.getElementById('projects-grid');
            grid.innerHTML = "";
            const sorted = [...projects].sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));
            sorted.forEach(p => {
                const safeTitle = escapeHtml(p.title);
                const safeDesc = escapeHtml(p.description);
                const safeTag = p.tag ? `<span class="project-tag">${escapeHtml(p.tag)}</span>` : '';
                const safeVideoID = p.videoID ? encodeURIComponent(String(p.videoID).trim()) : '';

                const mediaHtml = safeVideoID
                    ? `<div class="video-container"><iframe src="https://www.youtube-nocookie.com/embed/${safeVideoID}?rel=0" title="${safeTitle}" frameborder="0" allowfullscreen></iframe></div>`
                    : `<div class="project-preview-banner"><div class="project-preview-inner"><div class="project-preview-kicker">${escapeHtml(p.tag || 'Interactive Project')}</div><div class="project-preview-title">${safeTitle}</div></div></div>`;

                const links = [];
                if (p.url) {
                    links.push(`<a class="btn-ice project-link-btn" href="${escapeHtml(p.url)}" target="_blank" rel="noopener">Live Demo →</a>`);
                }
                if (p.githubUrl) {
                    links.push(`<a class="btn-ice project-link-btn" href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener">GitHub →</a>`);
                }
                if (safeVideoID) {
                    links.push(`<a class="btn-ice project-link-btn" href="https://www.youtube.com/watch?v=${safeVideoID}" target="_blank" rel="noopener">Watch on YouTube →</a>`);
                }
                const linksHtml = links.length ? `<div class="project-links">${links.join('')}</div>` : '';

                grid.innerHTML += `
                    <div class="glass tilt-card project-card-video">
                        ${mediaHtml}
                        ${safeTag}
                        <h3>${safeTitle}</h3>
                        <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:6px;">${safeDesc}</p>
                        ${linksHtml}
                    </div>`;
            });
        }

        function renderMarquee() {
            const track = document.getElementById('marquee-track');
            track.innerHTML = "";
            [...marqueeImages, ...marqueeImages].forEach((img, i) => {
                const fallback = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyODAiIGhlaWdodD0iMTIwIiB2aWV3Qm94PSIwIDAgMjgwIDEyMCI+PHJlY3Qgd2lkdGg9IjI4MCIgaGVpZ2h0PSIxMjAiIGZpbGw9IiMzMzMiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIyMCIgZmlsbD0iI2ZmZiI+SW1hZ2UgI2ZhbGxiYWNrPC90ZXh0Pjwvc3ZnPg==`;
                track.innerHTML += `<div class="marquee-item"><img src="${img}" onerror="this.src='${fallback}'"></div>`;
            });
        }

        // NEW CONSTANT: Base categories to initialize sidebar
        const BASE_CATEGORIES = ["Creative", "Guide", "Personal", "School", "Youtube", "Engineering"];

        function countCategories(posts) {
            const counts = {};
            // Initialize counts for base categories to ensure they show up even if count is 0
            BASE_CATEGORIES.forEach(cat => counts[cat] = 0); 

            posts.forEach(p => {
                const category = p.category || "Uncategorized";
                counts[category] = (counts[category] || 0) + 1;
            });
            return counts;
        }

        function renderCategories(posts) {
            const counts = countCategories(posts);
            const list = document.getElementById('category-list');
            if (!list) return;

            let html = '';
            // Sort categories alphabetically
            const allCategories = Object.keys(counts).sort();

            allCategories.forEach(cat => {
                const count = counts[cat] !== undefined ? counts[cat] : 0; 
                html += `
                    <li class="cat-item">
                        <span>${cat}</span> 
                        <span class="cat-count">${count}</span>
                    </li>
                `;
            });
            list.innerHTML = html;
        }

        window.renderBlogFeed = (posts) => {
            // Calculate and render categories first based on whatever posts are loaded
            renderCategories(posts);

            const list = document.getElementById('blog-list');
            list.innerHTML = "";
            posts.forEach(p => {
                const stats = calculateReadStats(p.content);

                let thumbContent;
                // If post image starts with "data:image", it's a Base64 image from the GUI, display it.
                if (p.image && p.image.startsWith('data:image')) {
                      thumbContent = `<img src="${p.image}" alt="${p.title}" style="width:100%; height:100%; object-fit:cover;">`;
                } else if (p.image) {
                    // Regular URL or Placeholder
                    thumbContent = `<img src="${p.image}" alt="${p.title}" onerror="this.onerror=null;this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMTQwIiB2aWV3Qm94PSIwIDAgMjgwIDE0MCI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxNDAiIGZpbGw9IiMzMzMiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIyMCIgZmlsbD0iI2ZmZiI+Q292ZXIgSW1hZ2U8L3RleHQ+PC9zdmc+'" style="width:100%; height:100%; object-fit:cover;">`;
                } else {
                    thumbContent = p.emoji || '📄';
                }

                const div = document.createElement('div');
                div.className = "glass tilt-card post-card-horiz";
                div.onclick = () => openReader(p.id);
                div.innerHTML = `
                    <div class="post-info">
                        <div class="post-meta-row"><span>📅 ${p.date}</span><span class="meta-tag"># ${p.category}</span></div>
                        <h3 class="post-title-lg">${p.title}</h3><p class="post-excerpt-sm">${p.excerpt}</p>
                        <div class="post-stats">${stats.count} words | ${stats.time} min read</div>
                    </div><div class="post-thumb-rect">${thumbContent}</div>`;
                list.appendChild(div);
            });
        }

        // --- 4. READER & COMMENTS ---
        async function openReader(id) {
            window.currentPostId = id;

            let post = window.liveBlogPosts.find(p => p.id === id) || window.staticBlogPosts.find(p => p.id === id);

            if(!post) return;

            // --- UPDATED: PARSE MARKDOWN ---
            // We now pass the content through marked.parse() to convert Markdown to HTML
            const markdownContent = post.content || "";
            const htmlContent = marked.parse(markdownContent);

            const stats = calculateReadStats(htmlContent); // stats calculated on final HTML

            document.getElementById('reader-title').innerText = post.title;
            document.getElementById('reader-date').innerText = "📅 " + post.date;
            document.getElementById('reader-stats').innerText = `${stats.count} words • ${stats.time} min read`;

            // Inject the parsed HTML
            document.getElementById('reader-body').innerHTML = htmlContent;

            // Handle Cover Image
            const coverImg = document.getElementById('reader-cover');
            // Check if image is Base64 data (starts with "data:image") or a regular URL
            if (post.image) {
                coverImg.src = post.image;
                coverImg.style.display = 'block';
            } else {
                coverImg.style.display = 'none';
            }

            // --- FETCH COMMENTS ON OPEN (If not static) ---
            if (!id.startsWith('static_') && window.fetchComments) {
                const freshComments = await window.fetchComments(id);
                post.comments = freshComments; // Update comments on the post object
            }

            renderComments(post);
            window.updateCommentFormVisibility();  
            updateSaveButtonState(); // Update save button state on open

            document.getElementById('blog-list').style.display = 'none';
            document.getElementById('blog-reader').style.display = 'block';

            // Update URL for deep linking
            history.pushState({ id: 'blog', postId: id }, '', '/blog/' + id);
            document.getElementById('blog').scrollIntoView({behavior: 'smooth'});
        }

        function closeReader() {
            document.getElementById('blog-reader').style.display = 'none';
            document.getElementById('blog-list').style.display = 'block';
            window.currentPostId = null;
            // When closing the reader, make sure to hide dashboard content
            const dashboardContent = document.getElementById('dashboard-content');
            if (dashboardContent) dashboardContent.style.display = 'none';

            // REMOVED: history.pushState({ id: 'blog' }, '', '/blog');
            // This URL manipulation is now handled by the 'Back to Journal' button calling showPage('blog')
        }

        function renderComments(post) {
            const container = document.getElementById('comments-container');
            container.innerHTML = "";
            const comments = post.comments || [];

            if(comments.length === 0) {
                container.innerHTML = `<div style="font-style:italic; opacity:0.7;">No comments yet.</div>`;
                return;
            }
            comments.forEach(c => {
                // If timestamp is ISO string, format it
                const timeDisplay = c.timestamp ? new Date(c.timestamp).toLocaleString() : c.time || 'N/A';

                container.innerHTML += `
                    <div class="comment-item">
                        <div class="comment-user">${c.user}</div>
                        <div class="comment-text">${c.text}</div>
                        <div class="comment-time">${timeDisplay}</div>
                    </div>`;
            });
        }

        window.updateCommentFormVisibility = () => {
            const form = document.getElementById('active-comment-form');
            const prompt = document.getElementById('login-prompt');
            if (window.currentUser && window.authUser && !window.authUser.isAnonymous) {
                form.style.display = 'block';
                prompt.style.display = 'none';
            } else {
                form.style.display = 'none';
                prompt.style.display = 'block';
            }
        };

        // window.submitComment logic is now in the module scope above.
        // It relies on window.updateCommentFormVisibility, window.showMessage, window.fetchComments, and window.renderComments being defined here.


        // --- 5. DASHBOARD & SAVING LOGIC ---

        function toggleSavePost() {
            if(!window.currentPostId) return;
            let saved = JSON.parse(localStorage.getItem('blueice_saved')) || [];
            const index = saved.indexOf(window.currentPostId);

            if(index > -1) {
                saved.splice(index, 1);
                window.showMessage("Removed from Saved Posts.");
            } else {
                saved.push(window.currentPostId);
                window.showMessage("Post Saved!");
            }
            localStorage.setItem('blueice_saved', JSON.stringify(saved));
            updateSaveButtonState();
        }

        function updateSaveButtonState() {
            const btn = document.getElementById('btn-save-post');
            if(!window.currentPostId) return;
            let saved = JSON.parse(localStorage.getItem('blueice_saved')) || [];

            if(saved.includes(window.currentPostId)) {
                btn.innerHTML = "❤️ Saved";
                btn.style.borderColor = "var(--accent-cyan)";
                btn.style.color = "var(--accent-cyan)";
            } else {
                btn.innerHTML = "🤍 Save";
                btn.style.borderColor = "var(--glass-border)";
                btn.style.color = "var(--text-primary)";
            }
        }

        function showDashboardSection(section) {
            const container = document.getElementById('dashboard-content');
            container.style.display = 'block';
            container.innerHTML = '';

            if(section === 'settings') {
                container.innerHTML = `
                    <div style="margin-bottom:15px; font-weight:700;">Account Details</div>
                    <div style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:5px;">Email: ${window.authUser?.email}</div>
                    <div style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:15px;">User ID: ${window.authUser?.uid}</div>
                    <button class="btn-ice" onclick="resetPassword()" style="font-size:0.8rem;">Send Password Reset Email</button>
                `;
            } else if(section === 'comments') {
                // Find comments by this user
                let myComments = [];
                // Combine lists to search
                const allPosts = [...window.liveBlogPosts, ...window.staticBlogPosts];
                // Dedupe roughly by ID
                const uniquePosts = Array.from(new Map(allPosts.map(item => [item.id, item])).values());

                uniquePosts.forEach(post => {
                    if(post.comments) {
                        post.comments.forEach(c => {
                            // Using the email check as a proxy for identifying user's comments
                            if(window.authUser && c.userId === window.authUser.uid) { 
                                myComments.push({ postTitle: post.title, text: c.text, postId: post.id });
                            }
                        });
                    }
                });

                if(myComments.length === 0) {
                    container.innerHTML = `<div style="font-style:italic; opacity:0.7;">You haven't commented on anything yet.</div>`;
                } else {
                    container.innerHTML = `<div style="margin-bottom:15px; font-weight:700;">Your Comments (Saved to Database)</div>`;
                    myComments.forEach(c => {
                        container.innerHTML += `
                            <div style="background:rgba(0,0,0,0.03); padding:10px; border-radius:6px; margin-bottom:10px; font-size:0.9rem;">
                                <div style="font-weight:600; margin-bottom:4px;">On "${c.postTitle}"</div>
                                <div style="font-style:italic;">"${c.text}"</div>
                                <div style="margin-top:5px; font-size:0.8rem; color:var(--accent-cyan); cursor:pointer;" onclick="showPage('blog'); openReader('${c.postId}')">Go to Post →</div>
                            </div>
                        `;
                    });
                }

            } else if(section === 'saved') {
                const savedIds = JSON.parse(localStorage.getItem('blueice_saved')) || [];
                const allPosts = [...window.liveBlogPosts, ...window.staticBlogPosts];
                const uniquePosts = Array.from(new Map(allPosts.map(item => [item.id, item])).values());

                const savedPosts = uniquePosts.filter(p => savedIds.includes(p.id));

                if(savedPosts.length === 0) {
                    container.innerHTML = `<div style="font-style:italic; opacity:0.7;">No saved posts yet.</div>`;
                } else {
                    container.innerHTML = `<div style="margin-bottom:15px; font-weight:700;">Saved Articles</div>`;
                    savedPosts.forEach(p => {
                        container.innerHTML += `
                            <div style="display:flex; align-items:center; justify-content:space-between; padding:10px; border-bottom:1px solid var(--glass-border);">
                                <span style="font-weight:600; font-size:0.9rem;">${p.title}</span>
                                <button class="btn-ice" style="padding:4px 8px; font-size:0.75rem;" onclick="showPage('blog'); openReader('${p.id}')">Read</button>
                            </div>
                        `;
                    });
                }
            }
        }

        // --- 6. INIT ---
        window.addEventListener('load', () => {

            // 1. URL FIX & DEEP LINK DETECTION (Moved to top to run immediately)
            // If the user arrived via a 404 redirect, fix the URL bar NOW.
            const redirectPath = sessionStorage.getItem('redirectPath');
            if(redirectPath) {
                history.replaceState(null, null, redirectPath);
                sessionStorage.removeItem('redirectPath');
            }

            // Now window.location.pathname is correct (e.g. "/projects" or "/blog/my-post")
            const currentPath = window.location.pathname;
            const isDeepLink = (currentPath.length > 1 && currentPath !== '/index.html' && currentPath !== '/');

            // 2. BOOT SPEED CONFIGURATION
            // If it's a deep link, we make the loading bar 2.5x faster (Updated from 5x)
            const speedMultiplier = isDeepLink ? 2.5 : 1; 

            // Boot screen animation
            const bar = document.getElementById('boot-bar'); 
            let w = 0;

            const int = setInterval(() => {
                // Increment width (multiplied by speed factor)
                w += (Math.random() * 5) * speedMultiplier; 

                if(w > 100) w = 100; 
                bar.style.width = w + "%";

                if(w === 100) {  
                    clearInterval(int);  

                    // 3. RUN ROUTER IMMEDIATELY 
                    // We switch the tabs BEHIND the boot screen before fading it out
                    handleInitialRoute();

                    setTimeout(() => {  
                        document.getElementById('boot-screen').style.opacity = '0';  

                        setTimeout(() => {  
                            document.getElementById('boot-screen').style.display = 'none';  

                            // 4. CONDITIONAL TYPEWRITER
                            // Only animate text if we landed on 'home'. 
                            // If we are on blog/projects, just set the text instantly.
                            const activeSection = document.querySelector('.page-section.active');
                            if (activeSection && activeSection.id === 'home') {
                                typeWriter(); 
                            } else {
                                // Instantly fill text so it's there if user clicks "Home" later
                                const el = document.getElementById('typewriter');
                                if(el) el.innerHTML = "Hi, I'm Archan."; 
                            }

                            // Call GUI handlers after DOM is loaded and boot screen is gone
                            initializePostCreatorHandlers(); 
                        }, 500); // Wait for fade out animation
                    }, 200); // Short pause at 100% width
                }
            }, 50);

            // DATA LOADING is handled by initApp in the module script above
            renderMarquee();
        });

        // Typewriter & Particles
        const txt = "Hi, I'm Archan."; 
        let ti = 0;

        function typeWriter() {  
            const el = document.getElementById('typewriter');  
            if (!el) return;

            // Ensure we start clean
            if (ti === 0) el.innerHTML = "";

            if(ti < txt.length) {  
                el.innerHTML += txt.charAt(ti);  
                ti++;  
                setTimeout(typeWriter, 100);  
            } 
            // IMPORTANT: Removed the 'else { handleInitialRoute() }' block
            // This prevents the animation from blocking the rest of the site.
        }

        const canvas = document.getElementById('particle-canvas');
        const ctx = canvas.getContext('2d');
        let particles = [];
        function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
        window.addEventListener('resize', resize); resize();
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2.5;
                this.speedX = (Math.random() - 0.5) * 1.5; this.speedY = (Math.random() - 0.5) * 1.5;
                this.opacity = Math.random() * 0.9 + 0.1;
            }
            update() {
                this.x += this.speedX; this.y += this.speedY;
                if (this.x > canvas.width) this.x = 0; if (this.x < 0) this.x = canvas.width;
                if (this.y > canvas.height) this.y = 0; if (this.y < 0) this.y = canvas.height;
            }
            draw() {
                const isDark = document.body.getAttribute('data-theme') === 'dark';
                ctx.fillStyle = isDark ? `rgba(34, 211, 238, ${this.opacity})` : `rgba(8, 145, 178, ${this.opacity})`;
                ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
            }
        }
        for (let i = 0; i < 80; i++) particles.push(new Particle());
        function animateParticles() { ctx.clearRect(0, 0, canvas.width, canvas.height); particles.forEach(p => { p.update(); p.draw(); }); requestAnimationFrame(animateParticles); }
        animateParticles();

        document.addEventListener('mousemove', (e) => {
            document.querySelectorAll('.tilt-card').forEach(card => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left; const y = e.clientY - rect.top;
                if (x > -50 && x < rect.width + 50 && y > -50 && y < rect.height + 50) {
                    const rotateX = ((y - rect.height/2) / 30) * -1;  
                    const rotateY = (x - rect.width/2) / 30;
                    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
                } else { card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)'; }
            });
        });

        // --- 7. ADMIN GUI LOGIC ---

        // Helper function to read file content (either text or base64 data URL)
        function readFile(file, type) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(reader.error);

                if (type === 'text') {
                    reader.readAsText(file);
                } else if (type === 'base64') {
                    reader.readAsDataURL(file);
                } else {
                    reject(new Error('Invalid file read type'));
                }
            });
        }

        // Helper function to compress image on client-side before base64
        // (Defined in Module above, but we also keep this here if needed by non-module contexts, 
        // though currently the module version is used by the upload function)


        // Handler for the Cover Image
        async function handleImageFile(file) {
            if (!file || !file.type.startsWith('image/')) {
                window.showMessage("Invalid file type. Please use an image (png/jpeg).", true);
                return;
            }
            try {
                // Compress the image before setting it (Aggressive compression: 800px, 0.6 quality)
                const base64Data = await compressImage(file, 800, 800, 0.6); 
                window.newPost.coverImageBase64 = base64Data;

                const preview = document.getElementById('cover-image-preview');
                const status = document.getElementById('cover-image-status');

                preview.src = base64Data;
                preview.style.display = 'block';
                status.innerText = `Cover Image Loaded: ${file.name}`;
            } catch(e) {
                window.showMessage("Failed to load image.", true);
                console.error(e);
            }
        }

        // Handler for the Markdown File
        async function handleMarkdownFile(file) {
            if (!file || !file.name.endsWith('.md')) {
                window.showMessage("Invalid file type. Please use a .md file.", true);
                return;
            }
            try {
                const content = await readFile(file, 'text');
                window.newPost.markdownContent = content;

                const preview = document.getElementById('markdown-content-preview');
                const status = document.getElementById('markdown-status');

                preview.value = content;
                preview.style.display = 'block';
                status.innerText = `Markdown Loaded: ${file.name}`;
            } catch(e) {
                window.showMessage("Failed to read markdown file.", true);
                console.error(e);
            }
        }


        function setupDragAndDrop(areaId, inputId, fileHandler) {
            const dropArea = document.getElementById(areaId);
            const fileInput = document.getElementById(inputId);

            if (!dropArea || !fileInput) return;

            // Prevent default drag behaviors
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                dropArea.addEventListener(eventName, preventDefaults, false);
            });

            // Highlight drop area when item is dragged over
            ['dragenter', 'dragover'].forEach(eventName => {
                dropArea.addEventListener(eventName, () => dropArea.classList.add('drag-over'), false);
            });

            // Unhighlight drop area when item leaves or is dropped
            ['dragleave', 'drop'].forEach(eventName => {
                dropArea.addEventListener(eventName, () => dropArea.classList.remove('drag-over'), false);
            });

            // Handle drop event
            dropArea.addEventListener('drop', (e) => {
                const dt = e.dataTransfer;
                const files = dt.files;
                if (files.length > 0) fileHandler(files[0]);
            }, false);

            // Handle input selection
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) fileHandler(e.target.files[0]);
            });
        }

        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        function initializePostCreatorHandlers() {
            // Setup handlers for Cover Image
            setupDragAndDrop('cover-image-drop-area', 'cover-image-input', handleImageFile);

            // Setup handlers for Markdown File
            setupDragAndDrop('markdown-drop-area', 'markdown-input', handleMarkdownFile);
        }
