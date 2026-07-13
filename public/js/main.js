document.addEventListener('DOMContentLoaded', () => {
  console.log('Antigravity E-Commerce Frontend Scripts Loaded.');

  const alerts = document.querySelectorAll('.alert');
  alerts.forEach(alert => {
    setTimeout(() => {
      alert.style.transition = 'opacity 0.5s ease';
      alert.style.opacity = '0';
      setTimeout(() => alert.remove(), 500);
    }, 5000);
  });

  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');

      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const activeContent = document.getElementById(tabId);
      if (activeContent) {
        activeContent.classList.add('active');
      }
    });
  });

  const qtyInputs = document.querySelectorAll('.cart-qty-input');
  qtyInputs.forEach(input => {
    input.addEventListener('change', async (e) => {
      const productId = input.getAttribute('data-product-id');
      const quantity = e.target.value;

      try {
        const response = await fetch('/api/cart/update', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ productId, quantity })
        });

        const result = await response.json();

        if (result.success) {
          window.location.reload();
        } else {
          alert(result.message || 'Failed to update quantity');
          window.location.reload();
        }
      } catch (err) {
        console.error('Error updating cart item:', err);
        alert('An error occurred. Please try again.');
      }
    });
  });
});


function confirmDelete(message = 'Are you sure you want to delete this?') {
  return confirm(message);
}
