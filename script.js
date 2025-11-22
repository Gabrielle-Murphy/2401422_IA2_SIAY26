
/*logout*/
function logout() {
  localStorage.removeItem('nec_current_user');
  window.location.href = 'login.html';
}
/* Products */
var products = [
  { id: 1, name: "Natural Cherry Blossom Perfume Oil (5ml)", price: 800.00, img: "perfumeoil.jpg" },
  { id: 2, name: "Raw Unrefined Cocoa Butter (200ml)", price: 2850.00, img: "cocoabutter.jpg"},
  { id: 3, name: "All Natural Jamaican Bar Soap (1 bar)", price: 500.00, img: "bodysoap.webp"},
  { id: 4, name: "Jamaican Black Castor Oil (100ml)", price: 2550.00, img: "castoroil.jpg"},
  { id: 5, name: "Pure Tea Tree Oil (10ml)", price: 1100.00, img: "teatree.jpg"},
  { id: 6, name: "Eucalyptus Essential Oil (5ml)", price: 975.00, img: "eucalyptus.jpg"}
];

function formatCurrency(n){
  return "J$ " + Number(n).toFixed(2);
}

function getCart(){
  try { return JSON.parse(localStorage.getItem('nec_cart') || '[]'); }
  catch(e){ return []; }
}
function saveCart(cart){
  localStorage.setItem('nec_cart', JSON.stringify(cart));
}

function addToCart(id){
  var cart = getCart();
  var prod = null;
  for(var i=0; i<products.length; i++) {
    if(products[i].id === id) {
      prod = products[i];
      break;
    }
  }
  if(!prod) { alert('Product not found'); return; }
  
  var item = null;
  for(var j=0; j<cart.length; j++) {
    if(cart[j].id === id) {
      item = cart[j];
      break;
    }
  }
  
  if(item) item.qty += 1;
  else cart.push({ id: id, qty: 1, price: prod.price });
  saveCart(cart);
  if(document.getElementById('cartTableBody')) renderCart();
  else flashMessage(prod.name + " added to cart");
}

function flashMessage(text){
  var el = document.createElement('div');
  el.setAttribute('role','status');
  el.style.position = 'fixed';
  el.style.right = '18px';
  el.style.bottom = '18px';
  el.style.background = 'var(--primary)';
  el.style.color = '#fff';
  el.style.padding = '10px 12px';
  el.style.borderRadius = '8px';
  el.style.boxShadow = '0 10px 30px rgba(0,0,0,0.12)';
  el.innerText = text;
  document.body.appendChild(el);
  setTimeout(function(){ el.remove(); }, 1800);
}

function setQuantity(id, value){
  var qty = parseInt(value) || 1;
  var cart = getCart();
  var item = null;
  for(var i=0; i<cart.length; i++){
    if(cart[i].id === id) {
      item = cart[i];
      break;
    }
  }
  if(!item) return;
  item.qty = qty < 1 ? 1 : qty;
  saveCart(cart);
  renderCart();
}

function updateQuantity(id, delta){
  var cart = getCart();
  var item = null;
  for(var i=0; i<cart.length; i++){
    if(cart[i].id === id) {
      item = cart[i];
      break;
    }
  }
  if(!item) return;
  item.qty += delta;
  if(item.qty < 1) item.qty = 1;
  saveCart(cart);
  renderCart();
}

function removeItem(id){
  var cart = getCart();
  var newCart = [];
  for(var i=0; i<cart.length; i++){
    if(cart[i].id !== id) newCart.push(cart[i]);
  }
  saveCart(newCart);
  renderCart();
}

function clearCart(){
  if(!confirm('Clear all items from your cart?')) return;
  localStorage.removeItem('nec_cart');
  renderCart();
}

function calculateTotals(cart){
  var subtotal = 0;
  for(var i=0; i<cart.length; i++){
    subtotal += cart[i].price * cart[i].qty;
  }
  var discount = subtotal >= 3000 ? Math.round(subtotal * 0.10) : 0;
  var taxable = subtotal - discount;
  var taxRate = 0.12; 
  var tax = Math.round(taxable * taxRate);
  var total = taxable + tax;
  return { subtotal: subtotal, discount: discount, tax: tax, total: total, taxRate: taxRate };
}

function renderProducts(){
  var grid = document.getElementById('productsGrid');
  if(!grid) return;
  grid.innerHTML = '';
  for(var i=0; i<products.length; i++){
    var p = products[i];
    var card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = ''
      + '<figure class="product-media" aria-hidden="false">'
      +   '<img src="'+p.img+'" alt="'+p.name+'">'
      + '</figure>'
      + '<div class="product-body">'
      +   '<div class="product-title" title="'+p.name+'">'+p.name+'</div>'
      +   '<div class="product-meta">'
      +     '<div>'
      +       '<div class="rating" aria-label="4.8 out of 5 stars"> 4.8 · 122</div>'
      +       '<div class="small">Free local shipping over J$4,000</div>'
      +     '</div>'
      +     '<div style="text-align:right">'
      +       '<div class="price">'+formatCurrency(p.price)+'</div>'
      +       '<div class="product-actions" aria-hidden="true">'
      +         '<button class="btn" onclick="addToCart('+p.id+')" aria-label="Add '+p.name+' to cart">Add to Cart</button>'
      +         '<button class="btn secondary" onclick="viewDetails('+p.id+')" aria-label="View details for '+p.name+'">View</button>'
      +       '</div>'
      +     '</div>'
      +   '</div>'
      + '</div>';
    grid.appendChild(card);
  }
}

function viewDetails(id){
  var p = null;
  for(var i=0; i<products.length; i++){
    if(products[i].id === id){
      p = products[i];
      break;
    }
  }
  if(!p) return;
  alert(p.name + "\n\nPrice: " + formatCurrency(p.price));
}

function renderCart(){
  var tableBody = document.getElementById('cartTableBody');
  var totalsEl = document.getElementById('cartTotals');
  if(!tableBody || !totalsEl) return;
  var cart = getCart();
  tableBody.innerHTML = '';

  if(cart.length === 0){
    tableBody.innerHTML = '<tr><td colspan="5" class="center small">Your cart is empty.</td></tr>';
    totalsEl.innerHTML = '';
    return;
  }

  for(var i=0; i<cart.length; i++){
    var item = cart[i];
    var product = null;
    for(var j=0; j<products.length; j++){
      if(products[j].id === item.id) {
        product = products[j];
        break;
      }
    }
    var tr = document.createElement('tr');
    tr.innerHTML = ''
      + '<td>'
      + '  <div class="cart-product">'
      + '    <div class="cart-thumb"><img src="'+product.img+'" alt="'+product.name+'"></div>'
      + '    <div><div><strong>'+product.name+'</strong></div></div>'
      + '  </div>'
      + '</td>'
      + '<td>'+formatCurrency(item.price)+'</td>'
      + '<td>'
      + '  <div class="flex" style="align-items:center">'
      + '    <button class="btn secondary" onclick="updateQuantity('+item.id+', -1)" aria-label="Decrease quantity">-</button>'
      + '    <input type="number" value="'+item.qty+'" min="1" style="width:72px" onchange="setQuantity('+item.id+', this.value)" aria-label="Quantity for '+product.name+'">'
      + '    <button class="btn secondary" onclick="updateQuantity('+item.id+', 1)" aria-label="Increase quantity">+</button>'
      + '  </div>'
      + '</td>'
      + '<td>'+formatCurrency(item.price * item.qty)+'</td>'
      + '<td><button class="btn ghost" onclick="removeItem('+item.id+')" aria-label="Remove '+product.name+'">Remove</button></td>'
    ;
    tableBody.appendChild(tr);
  }

  var totals = calculateTotals(cart);
  totalsEl.innerHTML = ''
    + '<div class="totals">'
    + '  <div class="space-between">'
    + '    <div>'
    + '      <div>Subtotal: <strong>' + formatCurrency(totals.subtotal) + '</strong></div>'
    + '      <div>Discount: <strong>' + formatCurrency(totals.discount) + '</strong></div>'
    + '      <div>Tax (' + Math.round(totals.taxRate*100) + '%): <strong>' + formatCurrency(totals.tax) + '</strong></div>'
    + '    </div>'
    + '    <div style="text-align:right">'
    + '      <div style="font-size:1.1rem">Total: <strong id="cartTotal">' + formatCurrency(totals.total) + '</strong></div>'
    + '      <div class="small">Taxes included where applicable</div>'
    + '    </div>'
    + '  </div>'
    + '  <div class="flex" style="margin-top:12px; justify-content:flex-end">'
    + '    <button class="btn" onclick="clearCart()">Clear All</button>'
    + '    <a class="btn" href="checkout.html">Proceed to Checkout</a>'
    + '  </div>'
    + '</div>'
  ;
}

function renderCheckoutSummary(){
  var tbody = document.querySelector('#checkoutSummary tbody');
  var totalsBox = document.getElementById('checkoutTotals');
  if(!tbody || !totalsBox) return;
  var cart = getCart();
  tbody.innerHTML = '';
  if(cart.length === 0){
    tbody.innerHTML = '<tr><td colspan="4" class="center small">No items in cart.</td></tr>';
    totalsBox.innerHTML = '';
    return;
  }
  for(var i=0; i<cart.length; i++){
    var item = cart[i];
    var p = null;
    for(var j=0; j<products.length; j++){
      if(products[j].id === item.id){
        p = products[j];
        break;
      }
    }
    var tr = document.createElement('tr');
    tr.innerHTML = ''
      + '<td>'
      + '  <div class="cart-product">'
      + '    <div class="cart-thumb"><img src="'+p.img+'" alt="'+p.name+'"></div>'
      + '    <div><strong>'+p.name+'</strong></div>'
      + '  </div>'
      + '</td>'
      + '<td>'+formatCurrency(p.price)+'</td>'
      + '<td>'+item.qty+'</td>'
      + '<td>'+formatCurrency(p.price * item.qty)+'</td>'
    ;
    tbody.appendChild(tr);
  }
  var totals = calculateTotals(cart);
  totalsBox.innerHTML = ''
    + '<div class="totals">'
    + '  <div>Subtotal: <strong>' + formatCurrency(totals.subtotal) + '</strong></div>'
    + '  <div>Discount: <strong>' + formatCurrency(totals.discount) + '</strong></div>'
    + '  <div>Tax: <strong>' + formatCurrency(totals.tax) + '</strong></div>'
    + '  <div style="margin-top:8px">Total: <strong>' + formatCurrency(totals.total) + '</strong></div>'
    + '</div>'
  ;
}

/*Registration & Login */
function registerUser(e){
  e.preventDefault();
  console.log('registerUser called');
  var name = document.getElementById("Name").value.trim();
  var email = document.getElementById("Email").value.trim();
  var username = document.getElementById("Username").value.trim();
  var password = document.getElementById("Password").value;

  var users = JSON.parse(localStorage.getItem("nec_users") || "[]");
  var exists = null;
  for(var i=0; i<users.length; i++){
    if(users[i].email === email || users[i].username === username){
      exists = users[i];
      break;
    }
  }
  if(exists){
    alert("Username or Email already exists. Please log in.");
    window.location.href = "login.html";
    return;
  }

  users.push({ name: name, email: email, username: username, password: password });
  localStorage.setItem("nec_users", JSON.stringify(users));

  alert("Registration successful! Please log in.");
  window.location.href = "login.html";
}

function loginUser(e){
  e.preventDefault();
  console.log('loginUser called');
  var username = document.getElementById('loginUser').value.trim();
  var pass = document.getElementById('loginPass').value;
  var users = JSON.parse(localStorage.getItem('nec_users') || '[]');
  var user = null;
  for(var i=0; i<users.length; i++){
    if(users[i].username === username && users[i].password === pass){
      user = users[i];
      break;
    }
  }
  if(!user){ 
    alert('Invalid username or password'); 
    return; 
  }
  localStorage.setItem('nec_current_user', JSON.stringify(user));
  alert('Welcome back, ' + user.name);
  window.location.href = 'index.html';
}

function checkLoginStatus(){
  var user = JSON.parse(localStorage.getItem('nec_current_user') || 'null');
  var el = document.getElementById('navUser');
  if(!el) return;

  if(user) {
    el.innerHTML = 'Hello, ' + user.name + ' · <a href="#" onclick="logout()" style="color:#fff; text-decoration:underline;">Logout</a>';
  } else {
    el.innerHTML = '<a href="login.html" style="color:#fff">Login</a>';
  }
}

/*Checkout validation */
function validateCheckout(e){
  e.preventDefault();
  var name = document.getElementById('shipName').value.trim();
  var address = document.getElementById('shipAddress').value.trim();
  var city = document.getElementById('shipCity').value.trim();
  var amount = Number(document.getElementById('amountPaid').value);

  if(!name || !address || !city || isNaN(amount)){
    alert('Please complete all shipping and payment fields.');
    return;
  }

  var cart = getCart();
  if(cart.length === 0){ 
    alert('Your cart is empty.'); 
    return; 
  }

  var totals = calculateTotals(cart);

  if(amount < totals.total){
    var shortage = totals.total - amount;
    alert(`You need to pay an additional ${formatCurrency(shortage)} to complete your order.`);
    return;
  } 
  else if(amount > totals.total){
    var change = amount - totals.total;
    if(!confirm(`You paid ${formatCurrency(amount)}. Your total is ${formatCurrency(totals.total)}. Your change is ${formatCurrency(change)}. Confirm order?`)) {
      return;
    }
  } 
  else {
    if(!confirm(`You paid the exact total of ${formatCurrency(totals.total)}. Confirm order?`)) {
      return;
    }
  }

  alert('Order confirmed! Thank you for shopping with Native Elements Co.');
  localStorage.removeItem('nec_cart');
  window.location.href = 'index.html';
}


/* Initialization */
document.addEventListener('DOMContentLoaded', function(){
  var user = JSON.parse(localStorage.getItem('nec_current_user') || 'null');

  var protectedPages = ["cart.html", "checkout.html"];
  var currentPage = location.pathname.split("/").pop();

  if (!user && protectedPages.indexOf(currentPage) !== -1) {
    alert("Please log in to access this page.");
    window.location.href = "login.html";
  }

  var navUser = document.getElementById('navUser');
  if (navUser && user) {
    navUser.innerHTML = 'Hello, ' + user.name + ' · <a href="#" onclick="logout()" style="color:#fff; text-decoration:underline;">Logout</a>';
  }

  renderProducts();
  renderCart();
  renderCheckoutSummary();
  checkLoginStatus();

  var regForm = document.getElementById('registerForm');
  if(regForm) regForm.addEventListener('submit', registerUser);

  var loginForm = document.getElementById('loginForm');
  if(loginForm) loginForm.addEventListener('submit', loginUser);

  var checkoutForm = document.getElementById('checkoutForm');
  if(checkoutForm) checkoutForm.addEventListener('submit', validateCheckout);
});

