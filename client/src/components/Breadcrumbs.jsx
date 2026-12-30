import { Breadcrumb } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Breadcrumbs({ items = [] }) {
  return (
    <Breadcrumb className="mb-3 small">
      <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>
        Home
      </Breadcrumb.Item>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <Breadcrumb.Item
            key={`${item.label}-${idx}`}
            active={isLast || !item.to}
            linkAs={!isLast && item.to ? Link : undefined}
            linkProps={!isLast && item.to ? { to: item.to } : undefined}
          >
            {item.label}
          </Breadcrumb.Item>
        );
      })}
    </Breadcrumb>
  );
}

export default Breadcrumbs;
