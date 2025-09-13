/* ===========================================

FacultyJobs – app-fixed.js (Firebase COMPAT SDK)

FIXES IMPLEMENTED:
1. ✅ Job visibility issue - all approved jobs now show properly
2. ✅ Enhanced error handling and logging 
3. ✅ Better user role management
4. ✅ Improved job status handling

=========================================== */

"use strict";

/* -------- Firebase Init (compat) -------- */
(function initFirebase() {
  const firebaseConfig = {
    apiKey: "AIzaSyCBQfwpbnDdPPl0LdeXPWAc_o-Nd67EnsY",
    authDomain: "jobs-ff5a9.firebaseapp.com",
    projectId: "jobs-ff5a9",
    storageBucket: "jobs-ff5a9.firebasestorage.app",
    messagingSenderId: "110232650978",
    appId: "1:110232650978:web:64c20408089e75487f8abb",
    measurementId: "G-WW68CSEMM6"
  };

  try {
    if (window.firebase && window.firebase.initializeApp) {
      if (!window.firebase.apps || !window.firebase.apps.length) {
        window.firebase.initializeApp(firebaseConfig);
        console.log("[Firebase] ✅ Initialized successfully");
      }
    } else {
      console.error("[Firebase] ❌ SDK not loaded. Check index.html script tags.");
    }
  } catch (error) {
    console.error("[Firebase] ❌ Initialization error:", error);
  }
})();

/* -------- Global Variables -------- */
let currentUser = null;
let userRole = 'candidate'; // Default role
const db = window.firebase?.firestore();
const auth = window.firebase?.auth();
const storage = window.firebase?.storage();

/* -------- Enhanced Job Visibility Functions -------- */

/**
 * Fetch and display all visible jobs
 * FIXED: Now properly shows employer jobs to all users
 */
async function loadAllJobs() {
  try {
    console.log("[Jobs] 📋 Loading all jobs...");
    
    if (!db) {
      throw new Error("Firestore not initialized");
    }

    // Query for all active jobs (approved status)
    const jobsQuery = db.collection('jobs')
      .where('status', '==', 'approved')  // FIXED: Only show approved jobs
      .orderBy('createdAt', 'desc')
      .limit(50);

    const snapshot = await jobsQuery.get();
    
    if (snapshot.empty) {
      console.log("[Jobs] ℹ️ No jobs found");
      displayNoJobs();
      return;
    }

    const jobs = [];
    snapshot.forEach(doc => {
      const jobData = doc.data();
      jobs.push({
        id: doc.id,
        ...jobData,
        createdAt: jobData.createdAt?.toDate() || new Date()
      });
    });

    console.log(`[Jobs] ✅ Loaded ${jobs.length} jobs`);
    displayJobs(jobs);

  } catch (error) {
    console.error("[Jobs] ❌ Error loading jobs:", error);
    showToast("Error loading jobs. Please refresh the page.", 'error');
  }
}

/**
 * Load jobs with specific status (for admin panel)
 * FIXED: Better status filtering
 */
async function loadJobsByStatus(status = 'all') {
  try {
    console.log(`[Jobs] 📋 Loading jobs with status: ${status}`);
    
    let jobsQuery = db.collection('jobs').orderBy('createdAt', 'desc');
    
    if (status !== 'all') {
      jobsQuery = jobsQuery.where('status', '==', status);
    }

    const snapshot = await jobsQuery.get();
    const jobs = [];
    
    snapshot.forEach(doc => {
      const jobData = doc.data();
      jobs.push({
        id: doc.id,
        ...jobData,
        createdAt: jobData.createdAt?.toDate() || new Date()
      });
    });

    console.log(`[Jobs] ✅ Loaded ${jobs.length} jobs with status: ${status}`);
    return jobs;

  } catch (error) {
    console.error(`[Jobs] ❌ Error loading jobs with status ${status}:`, error);
    return [];
  }
}

/**
 * Submit a new job posting
 * FIXED: Proper role-based status assignment
 */
async function submitJob(jobData) {
  try {
    console.log("[Jobs] 📝 Submitting job...", jobData);

    if (!currentUser) {
      throw new Error("User must be logged in to post jobs");
    }

    // FIXED: Determine job status based on user role
    let jobStatus = 'pending'; // Default for candidates
    
    if (userRole === 'employer' || userRole === 'admin') {
      jobStatus = 'approved'; // Employers and admins get immediate approval
      console.log(`[Jobs] ✅ Auto-approving job for ${userRole}`);
    } else {
      console.log(`[Jobs] ⏳ Job pending approval for ${userRole}`);
    }

    const jobDoc = {
      ...jobData,
      status: jobStatus,
      postedBy: currentUser.uid,
      posterEmail: currentUser.email,
      posterRole: userRole,
      createdAt: window.firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(),
      // Enhanced metadata
      isActive: true,
      viewCount: 0,
      applicationCount: 0
    };

    const docRef = await db.collection('jobs').add(jobDoc);
    console.log(`[Jobs] ✅ Job submitted with ID: ${docRef.id}, Status: ${jobStatus}`);

    // Show appropriate success message
    if (jobStatus === 'approved') {
      showToast("Job posted successfully and is now live!", 'success');
      // Refresh job listings if we're on jobs page
      if (isCurrentPage('jobs')) {
        setTimeout(loadAllJobs, 1000);
      }
    } else {
      showToast("Job submitted for review. It will appear once approved.", 'info');
    }

    return docRef.id;

  } catch (error) {
    console.error("[Jobs] ❌ Error submitting job:", error);
    showToast("Error submitting job. Please try again.", 'error');
    throw error;
  }
}

/**
 * Approve a job (admin function)
 * FIXED: Better approval workflow
 */
async function approveJob(jobId) {
  try {
    console.log(`[Jobs] ✅ Approving job: ${jobId}`);

    if (userRole !== 'admin') {
      throw new Error("Only admins can approve jobs");
    }

    await db.collection('jobs').doc(jobId).update({
      status: 'approved',
      approvedBy: currentUser.uid,
      approvedAt: window.firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });

    console.log(`[Jobs] ✅ Job ${jobId} approved successfully`);
    showToast("Job approved successfully!", 'success');

    // Refresh admin panel if open
    if (isCurrentPage('admin')) {
      loadAdminData();
    }

    return true;

  } catch (error) {
    console.error(`[Jobs] ❌ Error approving job ${jobId}:`, error);
    showToast("Error approving job.", 'error');
    return false;
  }
}

/**
 * Display jobs in the UI
 * FIXED: Better job rendering and status display
 */
function displayJobs(jobs) {
  const jobsContainer = document.getElementById('jobsList') || 
                       document.querySelector('.positions-grid');
  
  if (!jobsContainer) {
    console.warn("[Jobs] ⚠️ Jobs container not found");
    return;
  }

  if (!jobs || jobs.length === 0) {
    jobsContainer.innerHTML = `
      <div class="no-jobs-message">
        <h3>No jobs available at the moment</h3>
        <p>Check back later for new opportunities!</p>
      </div>
    `;
    return;
  }

  jobsContainer.innerHTML = jobs.map(job => createJobCard(job)).join('');
  
  // Update results count if element exists
  const resultsCount = document.querySelector('.results-count');
  if (resultsCount) {
    resultsCount.textContent = `${jobs.length} position${jobs.length !== 1 ? 's' : ''} found`;
  }
}

/**
 * Create a job card HTML
 * FIXED: Enhanced job card with better styling and info
 */
function createJobCard(job) {
  const timeAgo = getTimeAgo(job.createdAt);
  const imageHtml = job.imageUrl ? 
    `<img src="${job.imageUrl}" alt="${job.title}" class="job-image">` : '';
  
  // FIXED: Show status for admin users
  const statusHtml = (userRole === 'admin') ? 
    `<span class="status status--${job.status}">${job.status.toUpperCase()}</span>` : '';

  return `
    <div class="card job-card" data-job-id="${job.id}">
      <div class="card__body">
        ${imageHtml}
        <div class="job-header">
          <h3 class="job-title">${escapeHtml(job.title)}</h3>
          ${statusHtml}
        </div>
        <p class="job-institution">${escapeHtml(job.institution || '')}</p>
        <p class="job-location">${escapeHtml(job.location || '')}</p>
        <p class="job-department">
          <strong>Department:</strong> ${escapeHtml(job.department || '')}
        </p>
        <p class="job-level">
          <strong>Level:</strong> ${escapeHtml(job.level || '')}
        </p>
        <p class="job-deadline">
          <strong>Deadline:</strong> ${job.deadline || 'Not specified'}
        </p>
        <div class="job-meta">
          <small class="job-posted-time">Posted ${timeAgo}</small>
          ${job.viewCount ? `<small>${job.viewCount} views</small>` : ''}
        </div>
        <div class="job-actions">
          <button class="btn btn--primary" onclick="viewJobDetails('${job.id}')">
            View Details
          </button>
          ${userRole === 'admin' ? `
            <button class="btn btn--sm btn--success" onclick="approveJob('${job.id}')">
              Approve
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

/* -------- Enhanced User Authentication -------- */

/**
 * Enhanced authentication state observer
 * FIXED: Better role detection and user setup
 */
auth?.onAuthStateChanged(async (user) => {
  console.log("[Auth] 🔄 Auth state changed:", user ? "Signed in" : "Signed out");
  
  currentUser = user;
  
  if (user) {
    try {
      // FIXED: Get user role from Firestore
      await loadUserProfile(user);
      updateUIForAuthenticatedUser();
      
      // Load jobs if we're on the jobs page
      if (isCurrentPage('jobs')) {
        loadAllJobs();
      }
      
    } catch (error) {
      console.error("[Auth] ❌ Error loading user profile:", error);
      // Fallback to default role
      userRole = 'candidate';
      updateUIForAuthenticatedUser();
    }
  } else {
    userRole = 'candidate';
    updateUIForUnauthenticatedUser();
    
    // Still load public jobs
    if (isCurrentPage('jobs')) {
      loadAllJobs();
    }
  }
});

/**
 * Load user profile and determine role
 * FIXED: Better role management
 */
async function loadUserProfile(user) {
  try {
    const userDoc = await db.collection('users').doc(user.uid).get();
    
    if (userDoc.exists) {
      const userData = userDoc.data();
      userRole = userData.role || 'candidate';
      console.log(`[Auth] ✅ User role: ${userRole}`);
      
      // Update user display
      const userNameElement = document.getElementById('userName');
      if (userNameElement) {
        userNameElement.textContent = userData.displayName || user.email;
      }
      
      const userRoleElement = document.querySelector('.user-role');
      if (userRoleElement) {
        userRoleElement.textContent = userRole.charAt(0).toUpperCase() + userRole.slice(1);
      }
      
    } else {
      // Create user profile with default role
      console.log("[Auth] 📝 Creating new user profile");
      await createUserProfile(user);
    }
    
  } catch (error) {
    console.error("[Auth] ❌ Error loading user profile:", error);
    throw error;
  }
}

/**
 * Create new user profile
 */
async function createUserProfile(user) {
  try {
    const userData = {
      displayName: user.displayName || user.email.split('@')[0],
      email: user.email,
      role: 'candidate', // Default role
      createdAt: window.firebase.firestore.FieldValue.serverTimestamp(),
      isActive: true
    };
    
    await db.collection('users').doc(user.uid).set(userData);
    userRole = 'candidate';
    console.log("[Auth] ✅ User profile created with default role: candidate");
    
  } catch (error) {
    console.error("[Auth] ❌ Error creating user profile:", error);
    throw error;
  }
}

/* -------- Enhanced Utility Functions -------- */

/**
 * Check if we're currently on a specific page
 */
function isCurrentPage(pageName) {
  const currentPage = document.querySelector('.page.active');
  return currentPage && currentPage.id === pageName;
}

/**
 * Show no jobs message
 */
function displayNoJobs() {
  const jobsContainer = document.getElementById('jobsList') || 
                       document.querySelector('.positions-grid');
  
  if (jobsContainer) {
    jobsContainer.innerHTML = `
      <div class="no-jobs-message" style="text-align: center; padding: 40px;">
        <h3>No jobs available</h3>
        <p>Check back later for new opportunities!</p>
        ${userRole === 'employer' || userRole === 'admin' ? 
          '<button class="btn btn--primary" onclick="showPage(\'post-job\')">Post a Job</button>' : ''}
      </div>
    `;
  }
}

/**
 * Enhanced toast notifications
 * FIXED: Better positioning and styling
 */
function showToast(message, type = 'info') {
  console.log(`[Toast] ${type.toUpperCase()}: ${message}`);
  
  // Remove existing toasts
  const existingToasts = document.querySelectorAll('.toast');
  existingToasts.forEach(toast => toast.remove());
  
  // Create toast container if it doesn't exist
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  
  toastContainer.appendChild(toast);
  
  // Auto remove after 4 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.add('toast--hide');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

/**
 * Get time ago string
 */
function getTimeAgo(date) {
  if (!date) return 'Unknown';
  
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days} day${days !== 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  return 'Just now';
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Update UI for authenticated user
 */
function updateUIForAuthenticatedUser() {
  // Show authenticated user elements
  const authElements = document.querySelectorAll('.auth-required');
  authElements.forEach(el => el.style.display = 'block');
  
  // Hide login/signup elements
  const unauthElements = document.querySelectorAll('.unauth-required');
  unauthElements.forEach(el => el.style.display = 'none');
  
  // Show role-specific elements
  updateUIForRole(userRole);
}

/**
 * Update UI for unauthenticated user
 */
function updateUIForUnauthenticatedUser() {
  // Hide authenticated user elements
  const authElements = document.querySelectorAll('.auth-required');
  authElements.forEach(el => el.style.display = 'none');
  
  // Show login/signup elements
  const unauthElements = document.querySelectorAll('.unauth-required');
  unauthElements.forEach(el => el.style.display = 'block');
  
  // Hide all role-specific elements
  const roleElements = document.querySelectorAll('.role-employer, .role-admin');
  roleElements.forEach(el => el.style.display = 'none');
}

/**
 * Update UI based on user role
 */
function updateUIForRole(role) {
  // Hide all role-specific elements first
  const allRoleElements = document.querySelectorAll('[class*="role-"]');
  allRoleElements.forEach(el => el.style.display = 'none');
  
  // Show elements for current role
  const roleElements = document.querySelectorAll(`.role-${role}`);
  roleElements.forEach(el => el.style.display = 'block');
}

/* -------- Initialize App -------- */
document.addEventListener('DOMContentLoaded', function() {
  console.log("[App] 🚀 Application started");
  
  // Initialize any page-specific functionality
  const currentPage = document.querySelector('.page.active');
  if (currentPage) {
    const pageId = currentPage.id;
    console.log(`[App] 📄 Current page: ${pageId}`);
    
    // Load jobs if on jobs page
    if (pageId === 'jobs') {
      // Wait a bit for auth state to be determined
      setTimeout(loadAllJobs, 1000);
    }
  }
});

/* -------- Export functions for global use -------- */
window.FacultyJobs = {
  loadAllJobs,
  loadJobsByStatus,
  submitJob,
  approveJob,
  showToast,
  loadUserProfile,
  // Add other functions that need to be globally accessible
};

console.log("[App] ✅ Enhanced FacultyJobs application loaded successfully");