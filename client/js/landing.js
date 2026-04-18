// ============================================
// landing.js - Interactions for the landing page
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  // This replaces all <i data-lucide="..."> with actual SVG icons
  lucide.createIcons();

  // 2. Navbar Scroll Effect
  // Makes the navbar slightly translucent when scrolled
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.style.background = 'rgba(15, 23, 42, 0.95)';
      navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    } else {
      navbar.style.background = 'rgba(15, 23, 42, 0.8)';
      navbar.style.boxShadow = 'none';
    }
  });

  // 3. Simple Number Counter Animation for Stats
  // Animates numbers from 0 to target value when they come into view
  const stats = document.querySelectorAll('.stat-number');
  
  // Create an Intersection Observer to watch when stats enter the screen
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      // When the stat item is visible on screen
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.getAttribute('data-target'));
        const duration = 2000; // 2 seconds animation
        const step = target / (duration / 16); // 60fps
        let current = 0;

        const updateCounter = () => {
          current += step;
          if (current < target) {
            // Format number with commas (e.g., 10000 -> 10,000)
            entry.target.innerText = Math.ceil(current).toLocaleString();
            requestAnimationFrame(updateCounter);
          } else {
            entry.target.innerText = target.toLocaleString();
          }
        };

        updateCounter();
        // Stop observing once animated
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Start watching each stat element
  stats.forEach(stat => {
    observer.observe(stat);
  });

  // 4. Mobile Menu Toggle
  // Basic implementation for mobile menu (can be expanded later)
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  const navActions = document.querySelector('.nav-actions');

  mobileMenuBtn.addEventListener('click', () => {
    // In a full implementation, this would toggle a dedicated mobile menu overlay
    alert("Mobile menu clicked - this will open a drawer in a full implementation.");
  });
});
