import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { libraryAPI, studentsAPI } from '../../api/endpoints';
import { Plus, Trash2, Pencil, BookOpen, Search, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Library() {
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bookModal, setBookModal] = useState(false);
  const [borrowModal, setBorrowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [saving, setSaving] = useState(false);
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: 'General',
    copies_available: 1,
    total_copies: 1,
  });
  const [borrowForm, setBorrowForm] = useState({
    book: '',
    student: '',
    due_date: '',
  });

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const [bookRes, borrowRes, studRes] = await Promise.all([
        libraryAPI.getBooks(params),
        libraryAPI.getBorrows(),
        studentsAPI.getAll(),
      ]);
      setBooks(Array.isArray(bookRes.data) ? bookRes.data : []);
      setBorrows(Array.isArray(borrowRes.data) ? borrowRes.data : []);
      setStudents(Array.isArray(studRes.data) ? studRes.data : []);
    } catch (err) {
      toast.error('Failed to load library data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddBook = () => {
    setEditingBook(null);
    setBookForm({ title: '', author: '', isbn: '', category: 'General', copies_available: 1, total_copies: 1 });
    setBookModal(true);
  };

  const openEditBook = (book) => {
    setEditingBook(book);
    setBookForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      copies_available: book.copies_available,
      total_copies: book.total_copies,
    });
    setBookModal(true);
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: bookForm.title,
        author: bookForm.author,
        isbn: bookForm.isbn,
        category: bookForm.category,
        copies_available: parseInt(bookForm.copies_available),
        total_copies: parseInt(bookForm.total_copies),
      };
      if (editingBook) {
        await libraryAPI.updateBook(editingBook.id, payload);
        toast.success('Book updated');
      } else {
        await libraryAPI.createBook(payload);
        toast.success('Book added');
      }
      setBookModal(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to save book');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBook = async (id) => {
    try {
      await libraryAPI.deleteBook(id);
      toast.success('Book deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete book');
    }
  };

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await libraryAPI.createBorrow({
        book: parseInt(borrowForm.book),
        student: parseInt(borrowForm.student),
        due_date: borrowForm.due_date,
      });
      toast.success('Book issued');
      setBorrowModal(false);
      setBorrowForm({ book: '', student: '', due_date: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to issue book');
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (borrowId) => {
    try {
      await libraryAPI.returnBook(borrowId);
      toast.success('Book returned');
      fetchData();
    } catch (err) {
      toast.error('Failed to return book');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData({ search });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Library</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage books & borrow records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setBorrowModal(true)}>
            <BookOpen className="w-4 h-4 mr-2" /> Issue Book
          </Button>
          <Button onClick={openAddBook}>
            <Plus className="w-4 h-4 mr-2" /> Add Book
          </Button>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search books by title, author, ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="w-4 h-4 mr-2" /> Search
        </Button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Books */}
        <Card title="Books" subtitle="Library catalog">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : books.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">No books found</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {books.map((book) => (
                <div key={book.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111f38] hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-[#0d6b4f]/15 text-[#0d6b4f] dark:text-[#1a8a70]">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{book.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>
                        <p className="text-xs text-slate-400 mt-0.5">ISBN: {book.isbn}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="info">{book.category}</Badge>
                          <Badge variant={book.copies_available > 0 ? 'success' : 'danger'}>
                            {book.copies_available} / {book.total_copies} available
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEditBook(book)} className="p-2 rounded-lg text-slate-400 hover:text-[#0d6b4f] hover:bg-emerald-50 dark:hover:bg-emerald-950/30">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteBook(book.id)} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Borrows */}
        <Card title="Borrow Records" subtitle="Issued books">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : borrows.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">No borrow records</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {borrows.map((borrow) => (
                <div key={borrow.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111f38] hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{borrow.book_details?.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {borrow.student_details?.full_name} ({borrow.student_details?.roll_no})
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                        <span>Issued: {borrow.issue_date}</span>
                        <span>Due: {borrow.due_date || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant={borrow.status === 'Returned' ? 'success' : 'warning'}>{borrow.status}</Badge>
                      {borrow.status !== 'Returned' && (
                        <Button size="sm" variant="outline" onClick={() => handleReturn(borrow.id)}>
                          <RotateCcw className="w-3.5 h-3.5 mr-1" /> Return
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Book Modal */}
      <Modal isOpen={bookModal} onClose={() => setBookModal(false)} title={editingBook ? 'Edit Book' : 'Add Book'} maxWidth="max-w-xl">
        <form onSubmit={handleBookSubmit} className="space-y-4">
          <Input label="Title" name="title" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required />
          <Input label="Author" name="author" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} required />
          <Input label="ISBN" name="isbn" value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} required />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Category</label>
            <select name="category" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]">
              {['General', 'Hadith', 'Computer Science', 'Seerah', 'Fiqh', 'History', 'Arabic'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Total Copies" name="total_copies" type="number" min="1" value={bookForm.total_copies} onChange={(e) => setBookForm({ ...bookForm, total_copies: e.target.value })} required />
            <Input label="Available Copies" name="copies_available" type="number" min="0" value={bookForm.copies_available} onChange={(e) => setBookForm({ ...bookForm, copies_available: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setBookModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingBook ? 'Update' : 'Add'} Book</Button>
          </div>
        </form>
      </Modal>

      {/* Borrow Modal */}
      <Modal isOpen={borrowModal} onClose={() => setBorrowModal(false)} title="Issue Book" maxWidth="max-w-lg">
        <form onSubmit={handleBorrowSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Book</label>
            <select name="book" value={borrowForm.book} onChange={(e) => setBorrowForm({ ...borrowForm, book: e.target.value })} required className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]">
              <option value="">Select book</option>
              {books.filter((b) => b.copies_available > 0).map((b) => (
                <option key={b.id} value={b.id}>{b.title} ({b.copies_available} left)</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Student</label>
            <select name="student" value={borrowForm.student} onChange={(e) => setBorrowForm({ ...borrowForm, student: e.target.value })} required className="w-full px-3.5 py-2.5 bg-white dark:bg-[#111f38] border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b4f]">
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.full_name} ({s.roll_no})</option>
              ))}
            </select>
          </div>
          <Input label="Due Date" name="due_date" type="date" value={borrowForm.due_date} onChange={(e) => setBorrowForm({ ...borrowForm, due_date: e.target.value })} required />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setBorrowModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Issue Book</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

