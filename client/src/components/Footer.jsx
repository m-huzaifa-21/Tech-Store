import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FiCpu, FiMail, FiPhone, FiMapPin } from "react-icons/fi";

function Footer() {
  return (
    <footer className="ts-footer pt-5 pb-4 mt-auto">
      <Container>
        <Row className="g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <Col lg={4} md={6}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <FiCpu size={24} className="text-primary" />
              <span className="fs-4 fw-bold text-white">
                Tech<span className="text-primary">Store</span>
              </span>
            </div>
            <p className="small text-secondary mb-3">
              Your trusted destination for genuine smartphones, laptops, gaming
              gear, audio equipment, and modern computer accessories with Cash
              on Delivery.
            </p>
            <div className="d-flex flex-column gap-2 small">
              <span className="d-flex align-items-center gap-2">
                <FiMapPin size={15} className="text-primary" /> Karachi,
                Pakistan
              </span>
              <span className="d-flex align-items-center gap-2">
                <FiPhone size={15} className="text-primary" /> +92 300 123 4567
              </span>
              <span className="d-flex align-items-center gap-2">
                <FiMail size={15} className="text-primary" />{" "}
                support@techstore.pk
              </span>
            </div>
          </Col>

          <Col lg={2} md={6} xs={6}>
            <h6>Shop</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/products?category=smartphones">Smartphones</Link>
              </li>
              <li>
                <Link to="/products?category=laptops">Laptops</Link>
              </li>
              <li>
                <Link to="/products?category=gaming">Gaming</Link>
              </li>
              <li>
                <Link to="/products?category=headphones-earphones">
                  Headphones
                </Link>
              </li>
              <li>
                <Link to="/products?category=monitors">Monitors</Link>
              </li>
            </ul>
          </Col>

          <Col lg={3} md={6} xs={6}>
            <h6>Customer Account</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/profile">My Profile</Link>
              </li>
              <li>
                <Link to="/my-orders">Track Orders</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/wishlist">Wishlist</Link>
              </li>
              <li>
                <Link to="/contact">Help &amp; Contact</Link>
              </li>
            </ul>
          </Col>

          <Col lg={3} md={6}>
            <h6>Company &amp; Policies</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/about">About TechStore</Link>
              </li>
              <li>
                <Link to="/terms">Terms &amp; Conditions</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy Policy</Link>
              </li>
            </ul>
          </Col>
        </Row>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 small text-secondary gap-2">
          <span>
            &copy; {new Date().getFullYear()} TechStore. All rights reserved.
          </span>
          <span>Payment Method: Cash on Delivery (COD)</span>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
