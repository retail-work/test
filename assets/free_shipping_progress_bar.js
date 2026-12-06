document.addEventListener('DOMContentLoaded', function() {
  const progressContainer = document.querySelector('.shipping-progress');
  if (!progressContainer) return;

  const threshold = parseInt(progressContainer.dataset.threshold);
  const progress = progressContainer.querySelector('.progress');
  const message = progressContainer.querySelector('.shipping-message');
  const quantityInputs = document.querySelectorAll('.cart-item__quantity input');

  // Nếu quốc gia không có chính sách free shipping
  if (threshold === 0) {
    message.textContent = "Hiện chưa có chính sách hỗ trợ free shipping cho quốc gia của bạn.";
    if (progress) progress.style.width = "0%";
    return;
  }

  // Hàm cập nhật tiến trình
  function updateProgress(cart) {
    const remaining = threshold - cart.total_price;
    if (remaining > 0) {
      message.textContent = `${Shopify.formatMoney(remaining)} away from free shipping`;
    } else {
      message.textContent = "Congratulations! You've earned free shipping!";
    }
    progress.style.width = `${Math.min(100, (cart.total_price / threshold) * 100)}%`;
  }

  // Theo dõi thay đổi số lượng
  quantityInputs.forEach(input => {
    input.addEventListener('change', function() {
      setTimeout(() => {
        fetch('/cart.js')
          .then(response => response.json())
          .then(cart => updateProgress(cart));
      }, 300);
    });
  });
});
