import './footer.css';

const columns = [
  ['Company', ['About us', 'Careers', 'Our team']],
  ['Contact us', ['Help & support', 'Partner with us', 'Ride with us']],
  ['Legal', ['Terms & conditions', 'Cookie policy', 'Privacy policy']],
  ['Available in', ['Bhubaneswar', 'Cuttack', 'Puri']],
];

export default function Footer() {
  return <footer className="footer">
    <div className="footer-grid">
      <div>
        <p className="footer-brand">Tiffin<span>Run</span></p>
        <p>© {new Date().getFullYear()} TiffinRun</p>
      </div>
      {columns.map(([title, items]) => <div key={title}>
        <h3>{title}</h3>
        <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
      </div>)}
    </div>
    <div className="footer-bottom">
      <p>Hot food, carried to your door.</p>
      <a href="#menu">Browse the menu</a>
    </div>
  </footer>;
}