// Mirror of your Java menu items and pricing. GST percent is 10% to match your Java code's gst calculations.
const MENU = [
  { name: 'dosa', price: 45.0, desc: 'Crispy rice crepe served with sambar and chutney.', img: 'assets/dosa.svg' },
  { name: 'idli', price: 65.0, desc: 'Steamed rice cakes served with chutney and sambar.', img: 'assets/idli.svg' },
  { name: 'pulav', price: 150.0, desc: 'Fragrant vegetable pulao with mild spices and herbs.', img: 'assets/pulav.svg' },
  { name: 'pongal', price: 70.0, desc: 'Comforting rice and lentil dish tempered with ghee and pepper.', img: 'assets/pongal.svg' },
  { name: 'kesari bath', price: 85.0, desc: 'Sweet semolina dish flavored with saffron and ghee.', img: 'assets/kesari_bath.svg' }
];

const GST_PERCENT = 10; // percent

function findMenuItemByName(name){
  return MENU.find(it => it.name.toLowerCase() === name.toLowerCase());
}

function calculateItemTotal(price, qty){
  return price * qty;
}

function calculateGST(amount){
  return (amount * GST_PERCENT) / 100.0;
}

function calculateTotals(cart){
  // cart: [{name, price, qty}]
  const subtotal = cart.reduce((s, it) => s + (it.price * it.qty), 0);
  const gst = calculateGST(subtotal);
  const grand = subtotal + gst;
  return { subtotal, gst, grand };
}
