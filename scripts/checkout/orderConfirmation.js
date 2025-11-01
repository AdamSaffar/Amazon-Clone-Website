import { loadFromStorage, addToCart, saveToStorage } from '../../data/cart.js';
import { orders } from '../../data/orders.js';
import { loadProductsFetch, getProduct } from '../../data/products.js';
import {formatCurrency} from '../utils/money.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import { renderCartQuantity } from '../../data/cartHeader.js';

loadFromStorage();

loadProductsFetch().then(() => {
  renderOrderConfirmation();
  renderCartQuantity();
});

function handleBuyAgain(productId, quantity) {
  for (let i = 0; i < quantity; i++) {
    addToCart(productId);
    saveToStorage();
    renderCartQuantity();
  }
}
function renderOrderConfirmation() {
  let orderSummaryHTML = '';
  
  if(!orders || orders.length === 0) {
    document.querySelector('.js-order-confirmation')
      .innerHTML = ` <p>No recent orders found.</p>`;
      return;
  }
  orders.forEach(order => {
    if(!order || !order.products) {
      console.warn('Skipping invalid order: ', order);
      return;
    }
    const dateString = dayjs(order.orderTime).format('dddd, MMMM D');

    orderSummaryHTML += `
      <div class="order-container">
        <div class="order-header">
          <div class="order-header-left-section">
            <div class="order-date">
              <div class="order-header-label">Order Placed:</div>
              <div>${dateString}</div>
            </div>
            <div class="order-total">
              <div class="order-header-label">Total:</div>
              <div>$${formatCurrency(order.totalCostCents)}</div>
            </div>
          </div>
          <div class="order-header-right-section">
            <div class="order-header-label">Order ID:</div>
            <div>${order.id}</div>
          </div>
        </div>
    `;

    order.products.forEach(product => {
      const matchingProduct = getProduct(product.productId);
      if (!matchingProduct) {
      console.warn('⚠️ Product not found for ID:', product.productId);
      return; 
      }
      const deliveryDate = dayjs(product.estimatedDeliveryTime).format('dddd, MMMM D');

      orderSummaryHTML += `
        <div class="order-details-grid">
          <div class="product-image-container">
            <img class="product-image" src="${matchingProduct.image}">
          </div>

          <div class="product-details">
            <div class="product-name">${matchingProduct.name}</div>
            <div class="product-delivery-date">Arriving on: ${deliveryDate}</div>
            <div class="product-quantity">Quantity: ${product.quantity}</div>
            <button class="buy-again-button button-primary js-buy-again"
                    data-product-id= ${matchingProduct.id}
                    data-quantity="${product.quantity}>
              <img class="buy-again-icon" src="images/icons/buy-again.png">
              <span class="buy-again-message">Buy it again</span>
            </button>
          </div>

          <div class="product-actions">
            <a href="tracking.html?orderId=${order.id}&productId=${product.productId}">
              <button class="track-package-button button-secondary">
                Track package
              </button>
            </a>
          </div>
        </div>
      `;
    });

    orderSummaryHTML += `</div>`;
  });
  document.querySelector('.js-order-confirmation').innerHTML = orderSummaryHTML;

  document.querySelectorAll('.js-buy-again')
  .forEach((button) => {
    button.addEventListener('click', () => {
      const productId = button.dataset.productId;
      const quantity = parseInt(button.dataset.quantity, 10) || 1;
      handleBuyAgain(productId, quantity);
    });
  });
}