import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // Bạn có thể tạo file này để custom thêm CSS nếu muốn

const API_URL = 'http://localhost:8000/books';

export default function App() {
  const [books, setBooks] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  
  // State cho Modal Form (Thêm/Sửa)
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({
    id: '', bookName: '', studentName: '', borrowDate: '', returnDate: '', status: 'Chưa trả'
  });

  // Fetch dữ liệu khi load trang
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await axios.get(API_URL);
      setBooks(response.data);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu:", error);
    }
  };

  // 1. XỬ LÝ LỌC TRẠNG THÁI
  const filteredBooks = books.filter(book => {
    if (filterStatus === 'All') return true;
    return book.status === filterStatus;
  });

  // 2. XỬ LÝ FORM (THÊM / SỬA)
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openAddForm = () => {
    setFormData({ id: '', bookName: '', studentName: '', borrowDate: '', returnDate: '', status: 'Chưa trả' });
    setIsEdit(false);
    setShowForm(true);
  };

  const openEditForm = (book) => {
    setFormData(book);
    setIsEdit(true);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate dữ liệu
    if (!formData.bookName || !formData.studentName || !formData.borrowDate || !formData.returnDate) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    if (formData.borrowDate < today || formData.returnDate < today) {
      alert("Ngày mượn và ngày trả không được bé hơn ngày hiện tại!");
      return;
    }
    if (formData.returnDate < formData.borrowDate) {
      alert("Ngày trả không hợp lý!");
      return;
    }

    try {
      if (isEdit) {
        // Gọi API Cập nhật
        await axios.put(`${API_URL}/${formData.id}`, formData);
      } else {
        // Gọi API Thêm mới
        const newBook = { ...formData, id: Date.now().toString() };
        await axios.post(API_URL, newBook);
      }
      setShowForm(false);
      fetchBooks(); // Render lại dữ liệu
    } catch (error) {
      console.error("Lỗi khi lưu dữ liệu:", error);
    }
  };

  // 3. XỬ LÝ XÓA
  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa bản ghi này?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchBooks();
      } catch (error) {
        console.error("Lỗi khi xóa dữ liệu:", error);
      }
    }
  };

  // 4. CẬP NHẬT NHANH TRẠNG THÁI
  const handleStatusChange = async (book, newStatus) => {
    try {
      const updatedBook = { ...book, status: newStatus };
      await axios.put(`${API_URL}/${book.id}`, updatedBook);
      fetchBooks();
    } catch (error) {
      console.error("Lỗi cập nhật trạng thái:", error);
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Quản lý mượn trả sách</h3>
        <div className="d-flex gap-2">
          <select 
            className="form-select" 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">Lọc theo trạng thái</option>
            <option value="Đã trả">Đã trả</option>
            <option value="Chưa trả">Chưa trả</option>
          </select>
          <button className="btn btn-primary text-nowrap" onClick={openAddForm}>
            Thêm thông tin
          </button>
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <table className="table table-bordered table-hover align-middle text-center">
        <thead className="table-light">
          <tr>
            <th>STT</th>
            <th className="text-start">Tên sách</th>
            <th>Sinh viên mượn</th>
            <th>Ngày mượn</th>
            <th>Ngày trả</th>
            <th>Trạng thái</th>
            <th>Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {filteredBooks.map((book, index) => (
            <tr key={book.id}>
              <td>{index + 1}</td>
              <td className="text-start">{book.bookName}</td>
              <td>{book.studentName}</td>
              <td>{book.borrowDate}</td>
              <td>{book.returnDate}</td>
              <td>
                <select 
                  className={`form-select form-select-sm text-white text-center fw-bold ${book.status === 'Đã trả' ? 'bg-success' : 'bg-danger'}`}
                  style={{ width: '120px', margin: '0 auto', appearance: 'none' }}
                  value={book.status}
                  onChange={(e) => handleStatusChange(book, e.target.value)}
                >
                  <option className="bg-white text-dark" value="Đã trả">Đã trả</option>
                  <option className="bg-white text-dark" value="Chưa trả">Chưa trả</option>
                </select>
              </td>
              <td>
                <button className="btn btn-outline-warning btn-sm me-2" onClick={() => openEditForm(book)}>Sửa</button>
                <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(book.id)}>Xóa</button>
              </td>
            </tr>
          ))}
          {filteredBooks.length === 0 && (
            <tr><td colSpan="7">Không có dữ liệu</td></tr>
          )}
        </tbody>
      </table>

      {/* Modal Thêm/Sửa bằng Bootstrap Modal (hiển thị dạng absolute nếu showForm = true) */}
      {showForm && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">{isEdit ? 'Cập nhật thông tin mượn sách' : 'Thêm thông tin mượn sách'}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowForm(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Tên sách</label>
                    <input type="text" className="form-control" name="bookName" value={formData.bookName} onChange={handleInputChange} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Tên người mượn</label>
                    <input type="text" className="form-control" name="studentName" value={formData.studentName} onChange={handleInputChange} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Ngày mượn</label>
                    <input type="date" className="form-control" name="borrowDate" value={formData.borrowDate} onChange={handleInputChange} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Ngày trả</label>
                    <input type="date" className="form-control" name="returnDate" value={formData.returnDate} onChange={handleInputChange} />
                  </div>
                </div>
                <div className="modal-footer justify-content-center">
                  <button type="submit" className="btn btn-primary w-100">{isEdit ? 'Cập nhật' : 'Thêm'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}