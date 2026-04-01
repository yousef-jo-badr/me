import React, { createContext, useContext, useReducer, useState, useEffect } from "react";
import "./Main.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Sign from "./Sign"; 
import { 
  Search, ShoppingCart, LocationOn, Menu, 
  KeyboardArrowDown, Star, StarHalf, Close,
  ChevronRight, ArrowForwardIos, ArrowBackIos,
  AccountCircle, VerifiedUser, Language, 
  CreditCard, Lock, CheckCircle, Add, Remove
} from "@mui/icons-material";

const StateContext = createContext();

const initialState = {
  basket: [],
  isSideMenuOpen: false,
  showCartPage: false,
  showSignInPage: false,
  searchTerm: "",
  country: "United States",
  isCheckoutOpen: false,
  user: { name: "Guest", prime: true }
};

const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TO_BASKET":
      const existingItem = state.basket.find(item => item.id === action.item.id);
      if (existingItem) {
        return {
          ...state,
          basket: state.basket.map(item => 
            item.id === action.item.id ? { ...item, qty: item.qty + 1 } : item
          )
        };
      }
      return { ...state, basket: [...state.basket, { ...action.item, qty: 1 }] };

    case "DECREMENT_QTY":
      const itemToDec = state.basket.find(item => item.id === action.id);
      if (itemToDec.qty > 1) {
        return {
          ...state,
          basket: state.basket.map(item =>
            item.id === action.id ? { ...item, qty: item.qty - 1 } : item
          )
        };
      }
      return { ...state, basket: state.basket.filter(item => item.id !== action.id) };

    case "REMOVE_FROM_BASKET":
      return { ...state, basket: state.basket.filter(item => item.id !== action.id) };

    case "SET_COUNTRY":
      return { ...state, country: action.country };

    case "TOGGLE_SIDE_MENU":
      return { ...state, isSideMenuOpen: !state.isSideMenuOpen };

    case "SET_VIEW":
      return { 
        ...state, 
        showCartPage: action.view === 'cart', 
        showSignInPage: action.view === 'sign', 
        isCheckoutOpen: false, 
        isSideMenuOpen: false 
      };

    case "SET_SEARCH":
      return { ...state, searchTerm: action.term };
      
    case "TOGGLE_CHECKOUT":
      return { ...state, isCheckoutOpen: action.status };

    case "EMPTY_BASKET":
      return { ...state, basket: [] };

    default:
      return state;
  }
};

export default function AmazonApp() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <StateContext.Provider value={[state, dispatch]}>
      <div className="app-container">
        {/* Modern Toast Configuration */}
        <ToastContainer 
          position="bottom-right" 
          autoClose={2500} 
          theme="colored" 
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
        />

        {!state.showSignInPage && (
          <header className="main-header">
            <Navbar />
            <SubNavbar />
          </header>
        )}
        
        <SideMenu />
        
        <main className="content-area">
          {state.showSignInPage ? (
            <Sign />
          ) : state.isCheckoutOpen ? (
            <PaymentPage />
          ) : state.showCartPage ? (
            <CartPage /> 
          ) : (
            <HomePage />
          )}
        </main>
        
        {!state.showSignInPage && <Footer />}
      </div>
    </StateContext.Provider>
  );
}

function Navbar() {
  const [{ basket, searchTerm, country }, dispatch] = useContext(StateContext);
  const countries = ["United States", "Canada", "United Kingdom", "Germany", "Japan", "UAE"];
  const totalItems = basket.reduce((acc, item) => acc + item.qty, 0);

  return (
    <nav className="navbar">
      <div className="nav-left" onClick={() => dispatch({ type: 'SET_VIEW', view: 'home' })}>
        <img className="nav-logo" src="http://pngimg.com/uploads/amazon/amazon_PNG11.png" alt="Amazon" />
      </div>

      <div className="nav-location">
        <LocationOn className="loc-icon" />
        <div className="loc-text">
          <span className="text-xs">Deliver to</span>
          <select 
            className="country-picker" 
            value={country} 
            onChange={(e) => {
                dispatch({ type: 'SET_COUNTRY', country: e.target.value });
                toast.success(`Location updated to ${e.target.value}`);
            }}
          >
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="nav-search-container">
        <div className="search-category">All <KeyboardArrowDown fontSize="small" /></div>
        <input 
          className="search-input"
          type="text" 
          placeholder="Search for products, brands and more..." 
          value={searchTerm}
          onChange={(e) => dispatch({ type: 'SET_SEARCH', term: e.target.value })}
        />
        <button className="search-icon-btn" onClick={() => toast.info(`Searching: ${searchTerm}`)}>
            <Search />
        </button>
      </div>

      <div className="nav-right">
        <div className="nav-opt account-opt" onClick={() => dispatch({ type: 'SET_VIEW', view: 'sign' })}>
          <span className="text-xs">Hello, Sign in</span>
          <span className="text-sm-bold">Account & Lists <KeyboardArrowDown fontSize="small"/></span>
        </div>

        <div className="nav-opt orders-opt" onClick={() => toast.warning("Orders feature coming soon!")}>
          <span className="text-xs">Returns</span>
          <span className="text-sm-bold">& Orders</span>
        </div>

        <div className="nav-cart-btn" onClick={() => dispatch({ type: 'SET_VIEW', view: 'cart' })}>
          <div className="cart-stack">
            <ShoppingCart fontSize="large" />
            <span className="cart-count">{totalItems}</span>
          </div>
          <span className="text-sm-bold cart-label">Cart</span>
        </div>
      </div>
    </nav>
  );
}

function SubNavbar() {
  const [_, dispatch] = useContext(StateContext);
  return (
    <div className="sub-navbar">
      <div className="sub-all-trigger" onClick={() => dispatch({ type: 'TOGGLE_SIDE_MENU' })}>
        <Menu /> <span className="bold">All</span>
      </div>
      <div className="sub-links-container">
        <span>Today's Deals</span>
        <span>Customer Service</span>
        <span>Registry</span>
        <span>Gift Cards</span>
        <span>Sell</span>
      </div>
    </div>
  );
}

function HomePage() {
  const [{ searchTerm }, dispatch] = useContext(StateContext);
  const filteredProducts = product_list.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="home-container">
      <HeroCarousel />
      <div className="home-grid-wrapper">
        <div className="featured-quads">
          <QuadCard title="Gaming accessories" link="Shop now" images={quad_gaming} />
          <QuadCard title="Refresh your space" link="See more" images={quad_home} />
          <QuadCard title="Shop Deals in Fashion" link="See all" images={quad_recent} />
          <div className="sign-in-promo">
            <h3>Sign in for the best experience</h3>
            <button className="primary-btn" onClick={() => dispatch({ type: 'SET_VIEW', view: 'sign' })}>
                Sign in securely
            </button>
          </div>
        </div>

        <section className="product-listing-section">
          <h2 className="section-title">Inspired by your shopping trends</h2>
          <div className="product-grid">
            {filteredProducts.map(p => (
              <Product key={p.id} {...p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function HeroCarousel() {
  const banners = [
    "https://m.media-amazon.com/images/I/71Ie3JXGfVL._SX3000_.jpg",
    "https://m.media-amazon.com/images/I/61lwJy4B8PL._SX3000_.jpg",
    "https://m.media-amazon.com/images/I/71U-BeV336L._SX3000_.jpg"
  ];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hero-section">
      <div className="carousel-controls">
        <ArrowBackIos className="arrow prev" onClick={() => setIdx(idx === 0 ? 2 : idx - 1)} />
        <ArrowForwardIos className="arrow next" onClick={() => setIdx((idx + 1) % 3)} />
      </div>
      <div className="hero-slide-container" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {banners.map((img, i) => (
          <img key={i} src={img} className="hero-image" alt="Promotion" />
        ))}
      </div>
      <div className="hero-gradient-overlay" />
    </div>
  );
}

function Product({ id, title, price, rating, image, prime }) {
  const [_, dispatch] = useContext(StateContext);
  
  return (
    <div className="product-item">
      <div className="image-wrapper">
        <img src={image} alt={title} />
      </div>
      <div className="item-details">
        <h4 className="item-title">{title}</h4>
        <div className="item-rating">
          {Array(Math.floor(rating)).fill().map((_, i) => <Star key={i} className="star" />)}
          {rating % 1 !== 0 && <StarHalf className="star" />}
          <span className="rating-count">({Math.floor(Math.random() * 5000)})</span>
        </div>
        <div className="item-price">
          <span className="symbol">$</span>
          <span className="whole">{Math.floor(price)}</span>
          <span className="decimal">{Math.round((price % 1) * 100) || "00"}</span>
        </div>
        {prime && (
          <div className="prime-status">
            <VerifiedUser style={{fontSize: 14}}/> <span>prime</span>
          </div>
        )}
        <button className="add-cart-btn" onClick={() => {
            dispatch({ type: 'ADD_TO_BASKET', item: { id, title, price, image } });
            toast.success("Added to cart!");
        }}>Add to Cart</button>
      </div>
    </div>
  );
}

function CartPage() {
  const [{ basket }, dispatch] = useContext(StateContext);
  const total = basket.reduce((acc, item) => acc + (item.price * item.qty), 0);

  return (
    <div className="cart-page">
      <div className="cart-main">
        <div className="cart-header-title">
          <h1>Shopping Cart</h1>
          <span>Price</span>
        </div>
        <hr className="cart-divider" />
        {basket.length === 0 ? (
          <div className="cart-empty-state">
            <ShoppingCart className="empty-icon" />
            <h2>Your Cart is empty.</h2>
            <button className="shop-now-btn" onClick={() => dispatch({ type: 'SET_VIEW', view: 'home' })}>
              Go shopping
            </button>
          </div>
        ) : (
          basket.map((item) => (
            <div key={item.id} className="cart-row">
              <div className="cart-img-box">
                <img src={item.image} alt={item.title} />
              </div>
              <div className="cart-details-box">
                <div className="row-top">
                  <h3>{item.title}</h3>
                  <span className="row-price">${(item.price * item.qty).toFixed(2)}</span>
                </div>
                <div className="row-stock">In Stock</div>
                <div className="row-actions">
                  <div className="quantity-toggle">
                    <button onClick={() => dispatch({ type: 'DECREMENT_QTY', id: item.id })}><Remove fontSize="small" /></button>
                    <span>{item.qty}</span>
                    <button onClick={() => dispatch({ type: 'ADD_TO_BASKET', item: item })}><Add fontSize="small" /></button>
                  </div>
                  <span className="divider">|</span>
                  <button className="delete-btn" onClick={() => dispatch({ type: 'REMOVE_FROM_BASKET', id: item.id })}>Delete</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="cart-sidebar">
        <div className="summary-card">
          <div className="subtotal-info">
             Subtotal ({basket.reduce((a, b) => a + b.qty, 0)} items): <strong>${total.toFixed(2)}</strong>
          </div>
          <button 
            className="proceed-btn" 
            disabled={basket.length === 0}
            onClick={() => dispatch({ type: 'TOGGLE_CHECKOUT', status: true })}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

function PaymentPage() {
  const [{ basket }, dispatch] = useContext(StateContext);
  const total = basket.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const [placed, setPlaced] = useState(false);
  const [form, setForm] = useState({ card: "", date: "", cvv: "" });

  const isFormValid = form.card.length >= 16 && form.date.length >= 4 && form.cvv.length >= 3;

  const handlePlaceOrder = () => {
    if(!isFormValid) {
        toast.error("Invalid payment information!");
        return;
    }
    setPlaced(true);
    dispatch({ type: 'EMPTY_BASKET' });
    toast.success("Order confirmed!");
  };

  if (placed) return (
    <div className="success-overlay">
      <CheckCircle className="success-icon" />
      <h1>Order Placed!</h1>
      <p>Your delivery is scheduled for tomorrow.</p>
      <button className="primary-btn" onClick={() => dispatch({ type: 'SET_VIEW', view: 'home' })}>Continue Shopping</button>
    </div>
  );

  return (
    <div className="payment-page">
      <div className="checkout-form-container">
        <h2><Lock /> Secure Checkout</h2>
        <div className="form-section">
          <h3>1. Shipping Address</h3>
          <p>123 Tech Lane, Silicon Valley, CA</p>
          <hr />
          <h3>2. Payment Method</h3>
          <div className="input-field">
            <label>Card Number</label>
            <input 
              type="text" 
              maxLength="16"
              placeholder="0000 0000 0000 0000"
              value={form.card}
              onChange={(e) => setForm({...form, card: e.target.value})}
            />
          </div>
          <div className="form-row">
            <div className="input-field">
              <label>Exp Date</label>
              <input type="text" placeholder="MM/YY" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})}/>
            </div>
            <div className="input-field">
              <label>CVV</label>
              <input type="password" placeholder="***" maxLength="3" value={form.cvv} onChange={(e) => setForm({...form, cvv: e.target.value})}/>
            </div>
          </div>
        </div>
      </div>
      <div className="checkout-summary-container">
        <div className="summary-sticky">
           <h3>Order Summary</h3>
           <div className="summary-row"><span>Items:</span> <span>${total.toFixed(2)}</span></div>
           <div className="summary-row"><span>Shipping:</span> <span className="green">FREE</span></div>
           <hr />
           <div className="summary-total">Order Total: <span>${total.toFixed(2)}</span></div>
           <button 
             className={`place-order-btn ${!isFormValid ? 'disabled' : ''}`} 
             onClick={handlePlaceOrder}
             disabled={!isFormValid}
           >
             Place your order
           </button>
        </div>
      </div>
    </div>
  );
}

function SideMenu() {
  const [{ isSideMenuOpen }, dispatch] = useContext(StateContext);
  return (
    <>
      <div className={`menu-overlay ${isSideMenuOpen ? 'active' : ''}`} onClick={() => dispatch({ type: 'TOGGLE_SIDE_MENU' })}></div>
      <div className={`side-menu-drawer ${isSideMenuOpen ? 'active' : ''}`}>
        <div className="menu-header">
          <AccountCircle fontSize="large" /> 
          <h2>Hello, Sign In</h2>
          <Close className="close-trigger" onClick={() => dispatch({ type: 'TOGGLE_SIDE_MENU' })} />
        </div>
        <div className="menu-scroll-area">
          <div className="menu-section">
            <h3>Trending</h3>
            <p>Best Sellers</p>
            <p>New Releases</p>
            <p>Movers & Shakers</p>
          </div>
          <hr />
          <div className="menu-section">
            <h3>Digital Content</h3>
            <p className="flex-row">Prime Video <ChevronRight /></p>
            <p className="flex-row">Amazon Music <ChevronRight /></p>
            <p className="flex-row">Kindle E-readers <ChevronRight /></p>
          </div>
          <hr />
          <div className="menu-section">
            <h3>Help & Settings</h3>
            <p onClick={() => dispatch({ type: 'SET_VIEW', view: 'sign' })}>Your Account</p>
            <p>English</p>
            <p onClick={() => toast("Sign out...")}>Sign Out</p>
          </div>
        </div>
      </div>
    </>
  );
}

function QuadCard({ title, images, link }) {
  return (
    <div className="quad-card-container">
      <h3>{title}</h3>
      <div className="quad-image-grid">
        {images.map((img, i) => (
          <div key={i} className="quad-item-box">
            <img src={img.url} alt={img.label} />
            <span>{img.label}</span>
          </div>
        ))}
      </div>
      <span className="quad-footer-link">{link}</span>
    </div>
  );
}

function Footer() {
  return (
    <footer className="amazon-footer">
      <div className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        Back to top
      </div>
      <div className="footer-cols">
        <div className="f-col">
          <h4>Get to Know Us</h4>
          <p>Careers</p>
          <p>Blog</p>
          <p>About Amazon</p>
        </div>
        <div className="f-col">
          <h4>Make Money with Us</h4>
          <p>Sell products on Amazon</p>
          <p>Become an Affiliate</p>
          <p>Advertise Your Products</p>
        </div>
        <div className="f-col">
          <h4>Amazon Payment Products</h4>
          <p>Amazon Business Card</p>
          <p>Shop with Points</p>
          <p>Reload Your Balance</p>
        </div>
        <div className="f-col">
          <h4>Let Us Help You</h4>
          <p>Your Account</p>
          <p>Shipping Rates</p>
          <p>Help</p>
        </div>
      </div>
      <div className="footer-brand">
        <img src="http://pngimg.com/uploads/amazon/amazon_PNG11.png" alt="Amazon" />
        <div className="legal">
          <span>Conditions of Use</span>
          <span>Privacy Notice</span>
          <span>Your Ads Privacy Choices</span>
          <p>© 1996-2026, Amazon.com, Inc. or its affiliates</p>
        </div>
      </div>
    </footer>
  );
}

const product_list = [
  { id: 1, title: "Apple iPhone 15 Pro, 256GB, Blue Titanium", price: 999.00, rating: 4.5, image: "https://images.unsplash.com/photo-1607936854279-55e8a4c64888?w=500&auto=format&fit=crop&q=60", prime: true },
  { id: 2, title: "Sony WH-1000XM5 Wireless Noise Canceling Headphones", price: 348.00, rating: 5, image: "https://images.unsplash.com/photo-1577174881658-0f30ed549adc?w=500&auto=format&fit=crop&q=60", prime: true },
  { id: 3, title: "Samsung 49' Odyssey G9 Gaming Monitor", price: 1199.99, rating: 4.5, image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=500&auto=format&fit=crop&q=60", prime: false },
  { id: 4, title: "Nintendo Switch OLED Model w/ White Joy-Con", price: 349.00, rating: 5, image: "https://images.unsplash.com/photo-1680059439324-d373d9e9e63c?w=500&auto=format&fit=crop&q=60", prime: true },
  { id: 5, title: "Logitech MX Master 3S Wireless Performance Mouse", price: 99.00, rating: 5, image: "https://images.unsplash.com/photo-1625750188088-f6cd6756349c?w=500&auto=format&fit=crop&q=60", prime: false },
  { id: 6, title: "Kindle Paperwhite (16 GB) – 6.8' display", price: 149.99, rating: 4.5, image: "https://images.unsplash.com/photo-1673445354464-4dbd41e0ad89?w=500&auto=format&fit=crop&q=60", prime: true },
];

const quad_gaming = [
  { label: "Headsets", url: "https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?w=500" },
  { label: "Keyboards", url: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500" },
  { label: "Mice", url: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500" },
  { label: "Chairs", url: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500" },
];

const quad_home = [
  { label: "Kitchen", url: "https://plus.unsplash.com/premium_photo-1680382578857-c331ead9ed51?w=500" },
  { label: "Dining", url: "https://plus.unsplash.com/premium_photo-1723291306365-841e10185b6f?w=500" },
  { label: "Bedroom", url: "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=500" },
  { label: "Decor", url: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=500" },
];

const quad_recent = [
  { label: "Jeans", url: "https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=500" },
  { label: "Tops", url: "https://plus.unsplash.com/premium_photo-1687188210526-50610de047d8?w=500" },
  { label: "Dresses", url: "https://images.unsplash.com/photo-1631234764568-996fab371596?w=500" },
  { label: "Shoes", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500" },
];