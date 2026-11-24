/**
 * GAINT PRO Software Technologies - Active Theory 3D Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Active Theory Full-Screen WebGL 3D Liquid Engine
  let engine3D = null;
  if (document.getElementById('webgl-bg-canvas') && window.ActiveTheory3DEngine) {
    engine3D = new ActiveTheory3DEngine('webgl-bg-canvas');
  }

  // 2. Mobile Navigation Toggle
  const mobileToggleBtn = document.getElementById('mobile-toggle-btn');
  const navMenu = document.getElementById('nav-menu');

  if (mobileToggleBtn && navMenu) {
    mobileToggleBtn.addEventListener('click', () => {
      const isVisible = navMenu.style.display === 'flex';
      navMenu.style.display = isVisible ? 'none' : 'flex';
      if (!isVisible) {
        navMenu.style.flexDirection = 'column';
        navMenu.style.position = 'absolute';
        navMenu.style.top = '76px';
        navMenu.style.left = '0';
        navMenu.style.right = '0';
        navMenu.style.background = 'rgba(5, 8, 17, 0.98)';
        navMenu.style.padding = '24px 32px';
        navMenu.style.borderBottom = '1px solid rgba(255, 255, 255, 0.15)';
      }
    });
  }

  // 3. Service Morphing Interactions (Hover on Service Rows morphs the 3D sculpture)
  const serviceRows = document.querySelectorAll('.service-row');
  serviceRows.forEach(row => {
    const index = parseInt(row.getAttribute('data-service-index'), 10) || 0;

    row.addEventListener('mouseenter', () => {
      if (engine3D) {
        engine3D.setServiceMorph(index);
      }
    });

    row.addEventListener('click', () => {
      const isOpen = row.classList.contains('open');
      serviceRows.forEach(r => r.classList.remove('open'));
      if (!isOpen) {
        row.classList.add('open');
      }
    });
  });

  // 4. Terminal Enquiry Form Handler
  const terminalForm = document.getElementById('terminal-inquiry-form');
  const termSuccess = document.getElementById('terminal-success-msg');

  if (terminalForm) {
    terminalForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('term-name') ? document.getElementById('term-name').value : '';
      const phone = document.getElementById('term-phone') ? document.getElementById('term-phone').value : '';
      const service = document.getElementById('term-service') ? document.getElementById('term-service').value : '';
      const msg = document.getElementById('term-msg') ? document.getElementById('term-msg').value : '';

      console.log('Dispatch Received:', { name, phone, service, msg });

      if (termSuccess) {
        termSuccess.style.display = 'block';
      }
      terminalForm.reset();

      setTimeout(() => {
        if (termSuccess) {
          termSuccess.style.display = 'none';
        }
      }, 7000);
    });
  }
});
