import { orders } from '../data/orders.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import { loadProductsFetch, getProduct } from '../data/products.js';

const url = new URL(window.location.href);
const orderId = url.searchParams.get('orderId');
const productId = url.searchParams.get('productId');

loadProductsFetch().then(() => {
  renderTracking();
});

function renderTracking() {
  let trackingHTML = '';

  const order = orders.find(order => order.id === orderId);
  if(!order) {
    document.querySelector('.js-order-tracking').innerHTML = '<p>Order not found. </p>';
    return;
  }
  const product = order.products.find(p => p.productId === productId);
  if (!product) {
    document.querySelector('.js-order-tracking').innerHTML = `<p>Product not found in this order.</p>`;
    return;
  }

  const matchingProduct = getProduct(product.productId);
  const deliveryDate = dayjs(product.estimatedDeliveryTime || order.orderTime)
    .format('dddd, MMMM D');

  trackingHTML += 
  ` 
    <div class="order-tracking">
      <a class="back-to-orders-link link-primary" href="orders.html">
        View all orders
      </a>

      <div class="delivery-date">
        Arriving on ${deliveryDate}
      </div>

      <div class="product-info">
        ${matchingProduct.name}
      </div>

      <div class="product-info">
        Quantity: ${product.quantity}
      </div>

      <img class="product-image" src="${matchingProduct.image}">

      <div class="progress-labels-container">
        <div class="progress-label">
          Preparing
        </div>
        <div class="progress-label current-status">
          Shipped
        </div>
        <div class="progress-label">
          Delivered
        </div>
      </div>

      <div class="progress-bar-container">
        <div class="progress-bar"></div>
      </div>
    </div>
  </div>
  `;

  document.querySelector('.js-order-tracking')
    .innerHTML = trackingHTML;

}