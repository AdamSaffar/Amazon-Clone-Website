
import { cart, saveToStorage } from '../../data/cart.js';
import { getProduct } from '../../data/products.js';
import {getDeliveryOption} from '../../data/deliveryOptions.js'; 
import {formatCurrency} from '../utils/money.js';
import {addOrder} from '../../data/orders.js';

export function renderPaymentSummary() {
  let productPriceCents = 0;
  let shippingPriceCents = 0;
  let cartQuantity = 0;
  cart.forEach((cartItem) => {
    const product = getProduct(cartItem.productId);
    productPriceCents += product.priceCents * cartItem.quantity;
    const deliveryOption = getDeliveryOption(cartItem.deliveryOptionId);
    shippingPriceCents += deliveryOption.priceCents;
    cartQuantity += cartItem.quantity;
  });
  
  const totalBeforeTaxCents = productPriceCents + shippingPriceCents;
  const taxCents = totalBeforeTaxCents * 0.1;

  const totalCents = totalBeforeTaxCents + taxCents;


  const paymentSummaryHTML = `
    <div class="payment-summary-title">
      Order Summary
    </div>

    <div class="payment-summary-row">
      <div>Items (${cartQuantity}):</div>
      <div class="payment-summary-money">$${formatCurrency(productPriceCents)}</div>
    </div>

    <div class="payment-summary-row">
      <div>Shipping &amp; handling:</div>
      <div class="payment-summary-money">$${formatCurrency(shippingPriceCents)}</div>
    </div>

    <div class="payment-summary-row subtotal-row">
      <div>Total before tax:</div>
      <div class="payment-summary-money">$${formatCurrency(totalBeforeTaxCents)}</div>
    </div>

    <div class="payment-summary-row">
      <div>Estimated tax (10%):</div>
      <div class="payment-summary-money">$${formatCurrency(taxCents)}</div>
    </div>

    <div class="payment-summary-row total-row">
      <div>Order total:</div>
      <div class="payment-summary-money">$${formatCurrency(totalCents)}</div>
    </div>

    <button class="place-order-button button-primary 
      js-place-order">
      Place your order
    </button>
  `;

  document.querySelector('.js-payment-summary')
    .innerHTML = paymentSummaryHTML;

  
  document.querySelector('.js-place-order')
    .addEventListener('click', () =>{
      const order = {
        id: crypto.randomUUID(),
        orderTime: Date.now(),
        totalCostCents: totalCents,
        products: cart.map(cartItem => ({
          productId: cartItem.productId,
          quantity: cartItem.quantity,
          estimatedDeliveryTime:
            Date.now() +
            getDeliveryOption(cartItem.deliveryOptionId).deliveryDays * 24 * 60 * 60 * 1000
        }))
      };

      addOrder(order);

      // Clear cart and save
      cart.length = 0;
      saveToStorage();

      // Redirect to orders page
      window.location.href = 'orders.html';
    });
}