import { cart } from '../data/cart.js';

export function renderCartQuantity() {
  const quantity = cart.reduce((total, cartItem) => total + cartItem.quantity, 0);
  const cartQuantityElement = document.querySelector('.js-cart-quantity');

  if (cartQuantityElement) {
    cartQuantityElement.textContent = quantity;
  }
}