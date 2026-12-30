import { Pagination as BsPagination } from 'react-bootstrap';

function Pagination({ page = 1, pages = 1, onPageChange }) {
  if (pages <= 1) return null;

  const items = [];
  for (let number = 1; number <= pages; number += 1) {
    items.push(
      <BsPagination.Item
        key={number}
        active={number === page}
        onClick={() => onPageChange(number)}
      >
        {number}
      </BsPagination.Item>
    );
  }

  return (
    <div className="d-flex justify-content-center mt-4">
      <BsPagination className="mb-0">
        <BsPagination.Prev
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        />
        {items}
        <BsPagination.Next
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        />
      </BsPagination>
    </div>
  );
}

export default Pagination;
